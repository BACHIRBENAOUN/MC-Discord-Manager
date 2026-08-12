const { goals } = require("mineflayer-pathfinder");
const collect = require("./collect");

let followTarget = null;

function tick(bot) {

  // 💤 AFK LOCK
  if (bot.afkMode) {

    try {
      bot.pathfinder.setGoal(null);
    } catch {}

    try {
      bot.clearControlStates();
    } catch {}

    return;
  }

  if (
    bot.currentTask !== "follow" ||
    !followTarget
  ) return;

  const player =
    bot.players[followTarget];

  if (
    !player ||
    !player.entity
  ) return;

  bot.pathfinder.setGoal(
    new goals.GoalFollow(
      player.entity,
      2
    ),
    true
  );
}

module.exports = async function execute(
  bot,
  username,
  cmd
) {

  console.log(
    "EXECUTOR ACTION:",
    cmd.action
  );

  /*
   * أي أمر غير AFK يلغي AFK.
   */
  if (
    cmd.action !== "afk_here"
  ) {
    bot.afkMode = false;
  }

  /*
   * وقف أي هدف قديم.
   */
  try {
    bot.pathfinder.setGoal(null);
  } catch {}

  if (
    cmd.action !== "follow"
  ) {

    followTarget = null;

    if (
      cmd.action !== "afk_here"
    ) {
      bot.currentTask = "idle";
    }
  }

  switch (cmd.action) {

    case "follow":

      bot.afkMode = false;

      followTarget =
        username;

      bot.currentTask =
        "follow";

      console.log(
        "FOLLOW TARGET:",
        followTarget
      );

      console.log(
        "PLAYER:",
        bot.players[followTarget]
      );

      bot.chat(
        "✅ راني نتبعك"
      );

      break;


    case "stop":

      bot.afkMode = false;

      followTarget = null;

      bot.currentTask =
        "idle";

      bot.pathfinder.setGoal(null);

      bot.clearControlStates();

      require(
        "../bots/MineManager"
      ).stopMining();

      bot.chat(
        "🛑 وقفت"
      );

      break;


    case "collect":

      bot.afkMode = false;

      await collect(bot);

      break;


      case "mine": {

        bot.afkMode = false;

        try {
          bot.pathfinder.setGoal(null);
          bot.clearControlStates();
        } catch {}

        bot.currentTask = "idle";

        bot.chat(
          "🚫 التكسير معطل حالياً."
        );

        break;
      }


    case "farm":

      bot.afkMode = false;

      bot.chat(
        "🌾 رايح نزرع"
      );

      break;


    case "idle":

      bot.afkMode = false;

      bot.chat(
        "😴 حاضر"
      );

      break;


    case "afk_here":

      if (!bot.entity) {

        bot.chat(
          "❌ مازال ما دخلتش للسيرفر."
        );

        break;
      }

      followTarget = null;

      bot.afkMode = true;

      bot.currentTask =
        "afk";

      bot.afkPosition =
        bot.entity.position.clone();

      bot.pathfinder.setGoal(
        null
      );

      bot.clearControlStates();

      console.log(
        "💤 AFK POSITION:",
        bot.afkPosition
      );

      bot.chat(
        "✅ حفظت المكان وراني واقف هنا."
      );

      break;


    case "stay":

      bot.afkMode = false;

      followTarget = null;

      bot.currentTask =
        "idle";

      bot.pathfinder.setGoal(
        null
      );

      bot.clearControlStates();

      bot.chat(
        "🛑 راني واقف في بلاصتي."
      );

      break;


    case "sleep":
    case "spawnpoint":

      bot.afkMode = false;

      bot.chat(
        "🛏️ راني نبحث على سرير..."
      );

      await require(
        "../bots/BedManager"
      )(bot);

      break;


    case "boat":

      bot.afkMode = false;

      bot.chat(
        "🛶 راني نبحث على قارب..."
      );

      require(
        "../bots/VehicleManager"
      )(
        bot,
        "boat"
      );

      break;


    case "minecart":

      bot.afkMode = false;

      bot.chat(
        "🚋 راني نبحث على Minecart..."
      );

      require(
        "../bots/VehicleManager"
      )(
        bot,
        "minecart"
      );

      break;


    case "store":

      bot.afkMode = false;

      bot.currentTask =
        "store";

      bot.chat(
        "📦 راني نبحث على صندوق..."
      );

      await require(
        "../bots/StoreManager"
      )(bot);

      if (!bot.afkMode) {
        bot.currentTask =
          "idle";
      }

      break;


    default:

      bot.chat(
        "❓ الأمر غير معروف"
      );

      break;
  }
};

module.exports.tick = tick;
