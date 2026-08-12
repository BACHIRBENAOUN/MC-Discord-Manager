const mineflayer = require("mineflayer");
const executeAI = require("../ai/executor");
const parseCommand = require("../commands/parser");
const setupBehavior = require("./BotBehavior");
const setupCombat = require("./CombatManager");
const { pathfinder, Movements, goals } = require("mineflayer-pathfinder");
const { plugin: collectBlock } = require("mineflayer-collectblock");

module.exports = function createMinecraftBot(botData){

  const BOT_NAME = botData.name.toLowerCase();
  console.log("🚀 محاولة دخول Minecraft");
  console.log(botData);

    const bot = mineflayer.createBot({
      host: botData.host,
      port: Number(botData.port),
      username: botData.name,
      auth: botData.auth === "offline" ? "offline" : "microsoft",
      version: botData.version || false,
      connectTimeout: 30000,
      hideErrors: false,
      keepAlive: true,
      skipValidation: true,
      logErrors: true
    });
    bot.ownerMinecraft = botData.settings?.ownerMinecraft || "";
    bot.controlMode = botData.settings?.controlMode || "owner";

    // 💤 AFK state
    bot.afkMode = false;
    bot.afkPosition = null;


  bot.on("inject_allowed",()=>console.log("✅ inject_allowed"));
  bot.on("session",()=>console.log("✅ session"));
  bot.on("login",()=>console.log("✅ login event"));
  bot.on("spawn",()=>console.log("✅ spawn event"));
  bot.on("end",(reason)=>{
console.log("END:",reason);
});
  bot.on("error",(err)=>{
console.error(err);
});

  bot.once("login",()=>{
    console.log(`🔐 Login: ${bot.username}`);
  });

  bot.once("spawn",()=>{

    console.log(`✅ ${bot.username} دخل السيرفر`);

    bot.loadPlugin(collectBlock);

  // 🚫 منع البوت نهائياً من تكسير البلوكات تلقائياً
  const originalDig = bot.dig.bind(bot);
  bot.dig = async function(block, ...args) {
    if (bot.currentTask !== "store" && bot.currentTask !== "sleep") {
      console.log("🚫 BLOCK DIG BLOCKED:", block?.name || "unknown");
      return;
    }

    return originalDig(block, ...args);
  };
    bot.loadPlugin(pathfinder);

    const mcData = require("minecraft-data")(bot.version);
    const movements = new Movements(bot, mcData);

    movements.canDig = true;
    movements.allowSprinting = true;
    movements.allowFreeMotion = true;
    movements.allow1by1towers = false;
    movements.allowParkour = true;
    movements.scafoldingBlocks = [];

    bot.pathfinder.setMovements(movements);

    // ==========================================
    // 💤 AFK LOCK
    // ==========================================
    setInterval(() => {

      if (!bot.entity) return;
      if (!bot.afkMode) return;

      try {
        bot.pathfinder.setGoal(null);
      } catch {}

      try {
        bot.clearControlStates();
      } catch {}

    }, 250);

    let stuckTicks = 0;
    let lastPos = null;

    setInterval(() => {
      if (!bot.entity) return;

      const pos = bot.entity.position.floored();

      if (lastPos &&
          pos.x === lastPos.x &&
          pos.y === lastPos.y &&
          pos.z === lastPos.z) {

        stuckTicks++;

      } else {
        stuckTicks = 0;
      }

      lastPos = pos;
    },1000);

    setupCombat(bot);
    setupBehavior(bot);
let lastJump = 0;
setInterval(() => {
  if (!bot.entity) return;
  if (bot.afkMode) return;
  if (!bot.getControlState("sprint")) return;
  if (!bot.getControlState("forward")) return;
  if (!bot.entity.onGround) return;
  if (Date.now() - lastJump < 700) return;
  lastJump = Date.now();
  bot.setControlState("jump", true);
  setTimeout(() => bot.setControlState("jump", false), 120);
}, 100);
setInterval(() => {
  if (!bot.entity) return;
  if (bot.afkMode) return;

  if (bot.getControlState("forward") && bot.getControlState("sprint")) {
    if (bot.entity.onGround) bot.setControlState("jump", true);
    setTimeout(() => bot.setControlState("jump", false), 200);
  }
}, 250);

  });

  setInterval(() => { try { executeAI.tick(bot); } catch(e) { console.error("AI TICK:", e); } }, 500);


  setInterval(async()=>{
    if(!bot.entity) return;
    if(bot.afkMode) return;
    if(bot.currentTask !== "idle") return;
    if(bot.food >= 18) return;

    const food = bot.inventory.items().find(i =>
      [
        "bread",
        "steak",
        "cooked_beef",
        "cooked_chicken",
        "cooked_porkchop",
        "cooked_mutton",
        "baked_potato",
        "golden_carrot",
        "apple"
      ].some(f => i.name.includes(f))
    );

    if(!food) return;

    try{
      await bot.equip(food,"hand");
      await bot.consume();
      console.log("🍖 Ate:",food.name);
    }catch(e){
      console.log("Eat:",e.message);
    }
  },3000);

  const FOOD = [
    "bread",
    "cooked_beef",
    "steak",
    "cooked_porkchop",
    "cooked_chicken",
    "cooked_mutton",
    "cooked_rabbit",
    "baked_potato",
    "golden_carrot"
  ];



  setInterval(()=>{
    if(!bot.entity) return;
    if(bot.afkMode) return;
    if(bot.currentTask !== "idle") return;
    if(bot.combatTarget) return;

    const item = bot.nearestEntity(e =>
      e.name === "item" &&
      e.position.distanceTo(bot.entity.position) <= 8
    );

    if(!item) return;

    bot.pathfinder.setGoal(
      new goals.GoalNear(
        item.position.x,
        item.position.y,
        item.position.z,
        0
      )
    );

  },1000);

  setInterval(async()=>{
    if(!bot.entity) return;
    if(bot.afkMode) return;
    if(bot.currentTask !== "idle") return;

    try{
      const slots = {
        helmet:"head",
        chestplate:"torso",
        leggings:"legs",
        boots:"feet"
      };

      for(const part in slots){
        const item = bot.inventory.items().find(i=>i.name.includes(part));
        if(item){
          try{
            await bot.equip(item,slots[part]);
          }catch{}
        }
      }

    }catch{}
  },5000);

setTimeout(() => {
  console.log("🎨 Waiting before skin...");

  setTimeout(() => {
    if (!bot.entity) return;

    console.log("🎨 Sending skin command...");
    bot.chat("/skin url https://minesk.in/c1aaef47addd4305a55c3e71ff3f956c slim");
  }, 5000);

}, 1000);

// حركة الرأس
setInterval(() => {
  if (!bot.entity) return;
  if (bot.afkMode) return;
  if (bot.currentTask !== "idle") return;

  bot.look(
    Math.random() * Math.PI * 2,
    (Math.random() - 0.5) * 0.4,
    true
  );
}, 3000);

// Sneak
setInterval(() => {
  if (!bot.entity) return;
  if (bot.afkMode) return;
  if (bot.currentTask !== "idle") return;

  bot.setControlState("sneak", true);

  setTimeout(() => {
    if (!bot.entity) return;
    bot.setControlState("sneak", false);
  }, 1500);

}, 25000);

// تجهيز السلاح
setInterval(async () => {
  try {
    const weapon = bot.inventory.items().find(i =>
      i.name.includes("sword") || i.name.includes("axe")
    );

    if (weapon) {
      await bot.equip(weapon, "hand");
    }
  } catch {}
}, 4000);


  bot.on("message", async (jsonMsg) => {
    try {
      const raw = String(jsonMsg?.toString?.() || "").trim();
      if (!raw) return;

      console.log("[MESSAGE RAW]:", raw);

        // 🛫 AUTO TPA — OWNER ONLY
        const tpaMatch = raw.match(
          /\[SimpleTpa\]\s+([A-Za-z0-9_]{3,16})\s+has sent you a teleport(?: here)? request!/i
        );

        if (tpaMatch) {

          const tpaSender = tpaMatch[1];

          const owner = String(
            bot.ownerMinecraft || ""
          ).trim().toLowerCase();

          const sender = String(
            tpaSender || ""
          ).trim().toLowerCase();

          console.log(
            "🛫 TPA REQUEST:",
            tpaSender
          );

          if (owner && sender === owner) {

            console.log(
              "✅ TPA OWNER — قبول:",
              tpaSender
            );

            bot.chat("/tpaccept");

          } else {

            console.log(
              "🚫 TPA مرفوض — ليس OWNER:",
              tpaSender
            );
          }

          return;
        }


      let username = null;
        let message = raw;

        // 💬 UNIVERSAL CHAT PARSER
        // Vanilla + LuckPerms + PowerRanks + Prefixes

        const patterns = [

          // <Player> message
          /^<([A-Za-z0-9_]{3,16})>\s+(.+)$/,

          // Player: message
          /^([A-Za-z0-9_]{3,16})\s*:\s*(.+)$/,

          // [Prefix] Player: message
          /^\[[^\]]+\]\s*([A-Za-z0-9_]{3,16})\s*:\s*(.+)$/,

          // [Prefix] <Player> message
          /^\[[^\]]+\]\s*<([A-Za-z0-9_]{3,16})>\s+(.+)$/,

          // Prefix Player: message
          /^[^\s\[\]<>:]{1,20}\s+([A-Za-z0-9_]{3,16})\s*:\s*(.+)$/

        ];

        for (const pattern of patterns) {

          const match = raw.match(pattern);

          if (match) {

            username = match[1];
            message = match[2].trim();

            break;
          }
        }

        // 🧩 Minecraft JSON components
        if (!username) {

          const root = jsonMsg?.unsigned || jsonMsg;
          const component = root?.with?.[0];
          const parts = component?.extra;

          if (Array.isArray(parts) && parts.length >= 3) {

            const texts = parts
              .map(x => String(x?.text || "").trim())
              .filter(Boolean);

            for (let i = 0; i < texts.length; i++) {

              const possibleName = texts[i];

              if (/^[A-Za-z0-9_]{3,16}$/.test(possibleName)) {

                const possibleMessage =
                  texts.slice(i + 1).join(" ").trim();

                if (possibleMessage) {

                  username = possibleName;
                  message = possibleMessage;

                  break;
                }
              }
            }
          }
        }

        if (username) {
          username = username.trim();
        }

        console.log(
          "💬 PARSED CHAT:",
          username,
          "=>",
          message
        );


      if (!username || !message) return;
      if (username === bot.username) return;

      console.log("[CHAT]", username, "=>", message);

      const mode = bot.controlMode || "owner";

      if (mode === "owner" && username.toLowerCase() !== String(bot.ownerMinecraft || "").toLowerCase()) return;

      if (mode === "mention") {
        const words = message.split(/[[:space:]]+/);
        if (words.length < 2) return;
        if (words[0].toLowerCase() !== bot.username.toLowerCase()) return;
        if (words.length >= 2 && words[1].toLowerCase() === username.toLowerCase()) {
          message = words.slice(2).join(" ");
        }
      }

      if (!message.toLowerCase().startsWith(bot.username.toLowerCase())) return;

      const cmd = parseCommand(message.substring(bot.username.length).trim());

      console.log("PLAYER:", username);
      console.log("MSG:", message);
      console.log("CMD:", cmd);

      if (!cmd) return;

      try {
        await executeAI(bot, username, cmd);
      } catch (e) {
        console.error("EXECUTE:", e);
      }

    } catch (e) {
      console.error("MESSAGE PARSER ERROR:", e);
    }
  });

  bot.on("kicked",(reason)=>{
    console.log("❌ تم طرد البوت");
    try{
      console.log(JSON.stringify(reason));
    }catch{
      console.log(reason);
    }
  });


  setInterval(async()=>{
    if(!bot.entity || bot.currentTask !== "idle") return;

    const items = bot.inventory.items();
    if(items.length < 36) return;

    const KEEP = [
      "diamond","netherite","emerald","totem","elytra",
      "golden_apple","enchanted_book",
      "iron_ingot","gold_ingot",
      "shield","sword","pickaxe","axe",
      "helmet","chestplate","leggings","boots",
      "bread","steak","cooked"
    ];

    const trash = items.find(i =>
      !KEEP.some(k => i.name.includes(k))
    );

    if(!trash) return;

    await bot.tossStack(trash);
    console.log("🗑️ Dropped:",trash.name);

  },5000);


  return bot;
};

