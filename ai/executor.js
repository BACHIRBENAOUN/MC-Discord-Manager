const { goals } = require("mineflayer-pathfinder");
const collect = require("./collect");

let followTarget = null;

function tick(bot) {
  if (bot.currentTask !== "follow" || !followTarget) return;

  const player = bot.players[followTarget];
  if (!player || !player.entity) return;

  bot.pathfinder.setGoal(
    new goals.GoalFollow(player.entity, 2),
    true
  );
}

module.exports = async function execute(bot, username, cmd) {
  console.log("EXECUTOR ACTION:", cmd.action);
  switch (cmd.action) {

    case "follow":
      followTarget = username;
        bot.currentTask = "follow";
      bot.chat("✅ راني نتبعك");
      break;

    case "stop":
      followTarget = null;
        bot.currentTask = "idle";
      bot.pathfinder.setGoal(null);
      bot.clearControlStates();
        require("../bots/MineManager").stopMining();
      bot.chat("🛑 وقفت");
      break;

      case "collect":
        await collect(bot);
        break;
      case "mine":
        const mineBlock = require("../bots/MineManager");
        bot.currentTask = "mine";
        await mineBlock(bot, cmd.block || "stone", cmd.count || 1);
        bot.currentTask = "idle";
        break;

      case "farm":
        bot.chat("🌾 رايح نزرع");
        break;

      case "idle":
        bot.chat("😴 حاضر");
        break;
    default:
      bot.chat("❓ الأمر غير معروف");
      break;
  }
};

module.exports.tick = tick;
