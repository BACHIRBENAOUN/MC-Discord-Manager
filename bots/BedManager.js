const { goals } = require("mineflayer-pathfinder");

module.exports = async function(bot) {

  const bed = bot.findBlock({
    matching: block =>
      block &&
      block.name &&
      block.name.includes("bed") &&
      block.name !== "bedrock",
    maxDistance: 15
  });

  if (!bed) {
    bot.chat("❌ مالقيتش سرير.");
    return;
  }

  bot.currentTask = "sleep";

  try {

    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    console.log("🛏️ السرير:", bed.position);

    bot.chat("🛏️ راني نروح للسرير...");

    await Promise.race([
      bot.pathfinder.goto(
        new goals.GoalNear(
          bed.position.x,
          bed.position.y,
          bed.position.z,
          1
        )
      ),

      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("BED_GOTO_TIMEOUT")),
          6000
        )
      )
    ]);

    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    await new Promise(resolve =>
      setTimeout(resolve, 300)
    );

    /*
     * اضغط على السرير مباشرة.
     * ما نستعملوش /spawnpoint
     * وما نستعملوش bot.sleep()
     */
    console.log("🛏️ الضغط على السرير...");

    await bot.activateBlock(bed);

    await new Promise(resolve =>
      setTimeout(resolve, 1000)
    );

    bot.chat("📍 سيتّيت نقطة الظهور.");

  } catch (e) {

    console.log(
      "BED ERROR:",
      e?.message || e
    );

    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    if (e?.message === "BED_GOTO_TIMEOUT") {
      bot.chat("⏱️ ماقدرتش نوصل للسرير.");
    } else {
      bot.chat("❌ ماقدرتش نتفاعل مع السرير.");
    }

  } finally {

    try {
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
    } catch {}

    if (!bot.afkMode) {
      bot.currentTask = "idle";
    }
  }
};
