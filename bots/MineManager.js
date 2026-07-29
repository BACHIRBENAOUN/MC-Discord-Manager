const collectBlock = require("mineflayer-collectblock").plugin;

let cancelMining = false;

module.exports = async function(bot, blockName, count = 1) {
  if (!bot.collectBlock)
    bot.loadPlugin(collectBlock);

  bot.currentTask = "mine";
  cancelMining = false;

  let mined = 0;

  try {
    while (!cancelMining && mined < count) {

      const block = bot.findBlock({
        matching: b => b && b.name === blockName,
        maxDistance: 64
      });

      if (!block) {
        bot.chat("❌ ما لقيتش " + blockName);
        break;
      }

      const tool = bot.pathfinder.bestHarvestTool(block);
      if (tool) await bot.equip(tool, "hand");

      await bot.collectBlock.collect(block);

      mined++;
      console.log("Collected " + mined + "/" + count);
    }
  } catch (e) {
    console.log("Mine:", e.message);
  } finally {
    bot.currentTask = "idle";
  }

  if (cancelMining)
    bot.chat("🛑 أوقفت المهمة");
  else
    bot.chat("✅ جمعت " + mined + "/" + count);
};

module.exports.stopMining = function() {
  cancelMining = true;
};
