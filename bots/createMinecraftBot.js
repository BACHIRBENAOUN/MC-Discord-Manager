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

        auth:
        botData.auth === "offline"
        ? "offline"
        : "microsoft",

        version:
        botData.version || false,
        connectTimeout: 30000,

        hideErrors: false

    });
bot.on("inject_allowed",()=>console.log("✅ inject_allowed"));
bot.on("session",()=>console.log("✅ session"));
bot.on("login",()=>console.log("✅ login event"));
bot.on("spawn",()=>console.log("✅ spawn event"));
bot.on("end",(r)=>console.log("END:",r));
bot.on("error",(e)=>console.log("ERROR:",e));

    bot.once("login",()=>{

        console.log(
            `🔐 Login: ${bot.username}`
        );

    });

    bot.once("spawn",()=>{

        console.log(`✅ ${bot.username} دخل السيرفر`);



          bot.loadPlugin(collectBlock);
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

let stuckTicks = 0;
let lastPos = null;

setInterval(() => {
  if (!bot.entity) return;

  const pos = bot.entity.position.floored();

  if (lastPos && pos.x === lastPos.x && pos.y === lastPos.y && pos.z === lastPos.z) {
    stuckTicks++;

    if (stuckTicks >= 5) {
      console.log("⚠️ Bot stuck -> trying to escape");
      bot.setControlState("jump", true);
      bot.setControlState("forward", true);

      const block = bot.blockAt(bot.entity.position.offset(0, -1, 1));
      if (block && bot.canDigBlock(block)) {
        bot.dig(block).catch(() => {});
      }

      setTimeout(() => {
        bot.setControlState("jump", false);
        bot.setControlState("forward", false);
      }, 1000);

      stuckTicks = 0;
    }
  } else {
    stuckTicks = 0;
  }

  lastPos = pos;
}, 1000);

        setupCombat(bot);
        setupBehavior(bot);

}, 1000);

setInterval(() => executeAI.tick(bot), 500);
let followTarget = null;
setInterval(() => {
    if (!followTarget) return;
    const player = bot.players[followTarget];
    if (!player || !player.entity) return;
    bot.pathfinder.setGoal(new goals.GoalFollow(player.entity, 2), true);
}, 1000);
setInterval(async()=>{
if(!bot.entity || bot.currentTask !== "idle") return;
if(bot.food>=18) return;
const food=bot.inventory.items().find(i=>["bread","steak","cooked_beef","cooked_chicken","cooked_porkchop","cooked_mutton","baked_potato","golden_carrot","apple"].some(f=>i.name.includes(f)));
if(!food) return;
try{
await bot.equip(food,"hand");
await bot.consume();
console.log("🍖 Ate:",food.name);
}catch(e){console.log("Eat:",e.message);}
},3000);

        // 🍖 Auto Eat
const FOOD = [
  "bread","cooked_beef","steak","cooked_porkchop","cooked_chicken",
  "cooked_mutton","cooked_rabbit","baked_potato","golden_carrot",

  ];

bot.on("entitySpawn",(entity)=>{
    if(entity.name!=="item") return;
    console.log("====== ITEM ======");
    console.dir(entity.metadata,{depth:null});
});


  setInterval(()=>{
      if(!bot.entity || bot.currentTask !== "idle") return;
      if(bot.combatTarget) return;

      const item = bot.nearestEntity(e => e.name==="item" && e.position.distanceTo(bot.entity.position)<=8);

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

        // 🛡️ Auto Equip Armor
        setInterval(async()=>{
            if(!bot.entity || bot.currentTask !== "idle") return;
            try{
                const slots={helmet:"head",chestplate:"torso",leggings:"legs",boots:"feet"};
                for(const part in slots){
                    const item=bot.inventory.items().find(i=>i.name.includes(part));
                    if(item){
                        try{await bot.equip(item,slots[part]);}catch{}
                    }
                }
            }catch{}
        },5000);




        setTimeout(() => {
            console.log("🎨 Sending skin command...");
            bot.chat("/skin url https://minesk.in/c1aaef47addd4305a55c3e71ff3f956c slim");
        }, 5000);


        setInterval(()=>{
            if(!bot.entity || bot.currentTask !== "idle") return;
            bot.look(Math.random()*Math.PI*2,(Math.random()-0.5)*0.4,true);
        },3000);

        setInterval(()=>{
            bot.setControlState("sneak",true);
            setTimeout(()=>bot.setControlState("sneak",false),1500);
        },25000);

        setInterval(async()=>{
            try{
                const weapon = bot.inventory.items().find(i=>i.name.includes("sword")||i.name.includes("axe"));
                if(weapon) await bot.equip(weapon,"hand");
            }catch{}
        },4000);


    bot.on("kicked",(reason)=>{
        console.log("❌ تم طرد البوت");
        try{
            console.log(JSON.stringify(reason));
        }catch{
            console.log(reason);
        }
    });

    bot.on("error",(err)=>{
        console.log("❌ Minecraft Error:");
        console.log(err.message);
    });

    bot.on("end",(reason)=>{
        console.log("🔴 البوت خرج من السيرفر");
        console.log(reason);
    });



        // 🧹 Smart Inventory
setInterval(async()=>{
    if(!bot.entity || bot.currentTask !== "idle") return;

    const items = bot.inventory.items();
      const slots = bot.inventory.items().length;

    if(slots < 36) return;

        const KEEP = [
          "diamond","netherite","emerald","totem","elytra",
          "golden_apple","enchanted_book",
          "iron_ingot","gold_ingot",
          "shield","sword","pickaxe","axe",
          "helmet","chestplate","leggings","boots",
          "bread","steak","cooked"
        ];

        const trash = items.find(i=>
          !KEEP.some(k=>i.name.includes(k))
        );

        if(!trash) return;

        await bot.tossStack(trash);
        console.log("🗑️ Dropped:", trash.name);

},5000);

  bot.on("message", async (jsonMsg) => {
    let username = "";
    let message = "";
    if (jsonMsg.with && jsonMsg.with.length >= 2) {
      username = jsonMsg.with[0].toString();
      message = jsonMsg.with[1].toString();
    } else {
      return;
    }
    console.log("[CHAT] " + username + ": " + message);
    const text = message.toLowerCase().trim();
    if (!text.startsWith(BOT_NAME)) return;
    const cmd = parseCommand(text.slice(BOT_NAME.length).trim());
    console.log("CMD:", cmd);
    if (!cmd) return;
    await executeAI(bot, username, cmd);
  });

  return bot;
};
