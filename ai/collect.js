module.exports = async function collect(bot) {
    const item = bot.nearestEntity(e =>
        e.name === "item" &&
        e.position.distanceTo(bot.entity.position) < 16
    );

    if (!item) {
        bot.chat("📦 ما لقيتش أي آيتم قريب.");
        return;
    }

    bot.chat("📦 رايح نجمع...");
    bot.pathfinder.setGoal(
        new (require("mineflayer-pathfinder").goals.GoalNear)(
            item.position.x,
            item.position.y,
            item.position.z,
            1
        )
    );
};
