const { goals } = require("mineflayer-pathfinder");

function waitForWindowOpen(bot, timeout = 3000) {
  return new Promise((resolve, reject) => {
    let finished = false;

    const cleanup = () => {
      bot.removeListener("windowOpen", onOpen);
      bot.removeListener("message", onMessage);
      clearTimeout(timer);
    };

    const finish = (fn, value) => {
      if (finished) return;
      finished = true;
      cleanup();
      fn(value);
    };

    const onOpen = (window) => {
      finish(resolve, window);
    };

    const onMessage = (msg) => {
      try {
        const text =
          String(msg?.toString?.() || "").toLowerCase();

        if (
          text.includes("don't have") &&
          (
            text.includes("permission") ||
            text.includes("use that") ||
            text.includes("build here")
          )
        ) {
          finish(
            reject,
            new Error("PROTECTED_REGION")
          );
        }
      } catch {}
    };

    const timer = setTimeout(() => {
      finish(
        reject,
        new Error("WINDOW_OPEN_TIMEOUT")
      );
    }, timeout);

    bot.once("windowOpen", onOpen);
    bot.on("message", onMessage);
  });
}


module.exports = async function(bot) {

  const chest = bot.findBlock({
    matching: block =>
      block &&
      block.name &&
      block.name.includes("chest"),
    maxDistance: 15
  });

  if (!chest) {
    bot.chat("❌ مالقيتش صندوق.");
    return;
  }

  bot.currentTask = "store";

  let container = null;
  let deposited = 0;
  let skipped = 0;

  try {

    /*
     * وقف أي حركة قديمة.
     */
    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    console.log(
      "📦 رايح للصندوق:",
      chest.position
    );

    /*
     * الوصول للصندوق بمهلة.
     */
    await Promise.race([
      bot.pathfinder.goto(
        new goals.GoalNear(
          chest.position.x,
          chest.position.y,
          chest.position.z,
          2
        )
      ),

      new Promise((_, reject) =>
        setTimeout(
          () => reject(
            new Error("CHEST_GOTO_TIMEOUT")
          ),
          6000
        )
      )
    ]);

    /*
     * وقف مباشرة قبل التفاعل.
     */
    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    const chestBlock =
      bot.blockAt(chest.position);

    if (!chestBlock) {
      throw new Error(
        "CHEST_BLOCK_NOT_FOUND"
      );
    }

    console.log(
      "📦 محاولة فتح الصندوق..."
    );

    /*
     * ننتظر فتح الصندوق.
     */
    const opening =
      waitForWindowOpen(bot, 3000);

    /*
     * مهم جداً:
     * منع unhandled rejection.
     */
    opening.catch(() => {});

    try {
      await bot.openBlock(chestBlock);
    } catch {}

    container = await opening;

    console.log(
      "📦 الصندوق تفتح."
    );

    /*
     * خزّن الأغراض واحد بواحد.
     *
     * إذا الصندوق عامر أو item معيّن ما قدرش
     * يدخل، نتجاوزو ونكمل.
     */
    const items =
      bot.inventory.items();

    for (const item of items) {

      if (!item) continue;

      /*
       * خلي الأسلحة والأدوات والدرع والأكل.
       */
      if (item.name.includes("sword")) continue;
      if (item.name.includes("pickaxe")) continue;
      if (item.name.includes("axe")) continue;
      if (item.name.includes("shovel")) continue;
      if (item.name.includes("hoe")) continue;

      if (item.name.includes("helmet")) continue;
      if (item.name.includes("chestplate")) continue;
      if (item.name.includes("leggings")) continue;
      if (item.name.includes("boots")) continue;

      if (item.foodPoints) continue;

      try {

        await container.deposit(
          item.type,
          null,
          item.count
        );

        deposited++;

      } catch (e) {

        skipped++;

        console.log(
          "📦 تخطيت:",
          item.name,
          "-",
          e?.message || e
        );

        /*
         * destination full أو item ما قدرش يدخل:
         * ما نوقفوش العملية كاملة.
         */
        continue;
      }
    }

    /*
     * أغلق الصندوق دائماً بعد التخزين.
     */
    try {
      if (container) {
        await container.close();
      }
    } catch {}

    container = null;

    /*
     * وقف أي حركة ممكن تكون بقات.
     */
    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    if (deposited > 0) {

      if (skipped > 0) {
        bot.chat(
          `📦 خزنت الأغراض، بصح خليت ${skipped} غرض ماكانش بلاصتو.`
        );
      } else {
        bot.chat(
          "📦 خلصت التخزين."
        );
      }

    } else {

      bot.chat(
        "📦 ماكانش بلاصة كافية في الصندوق."
      );
    }

  } catch (e) {

    console.log(
      "STORE ERROR:",
      e?.message || e
    );

    /*
     * إذا الصندوق مازال مفتوح، سدو.
     */
    try {
      if (container) {
        await container.close();
      }
    } catch {}

    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    if (
      e?.message === "PROTECTED_REGION"
    ) {

      bot.chat(
        "🛡️ المنطقة محمية، ما نقدرش نستعمل الصندوق هنا."
      );

    } else if (
      e?.message === "WINDOW_OPEN_TIMEOUT"
    ) {

      bot.chat(
        "🛡️ الصندوق ما قبلش التفاعل."
      );

    } else if (
      e?.message === "CHEST_GOTO_TIMEOUT"
    ) {

      bot.chat(
        "⏱️ ماقدرتش نوصل للصندوق بسرعة."
      );

    } else if (
      e?.message === "CHEST_BLOCK_NOT_FOUND"
    ) {

      bot.chat(
        "❌ الصندوق اختفى قبل ما نفتحو."
      );

    } else {

      bot.chat(
        "❌ صار مشكل أثناء التخزين."
      );
    }

  } finally {

    /*
     * رجع الحالة عادية.
     */
    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    if (!bot.afkMode) {
      bot.currentTask = "idle";
    }
  }
};
