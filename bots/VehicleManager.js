module.exports = async function(bot,type){

  const vehicle = bot.nearestEntity(e =>
    e.name &&
    e.name.includes(type) &&
    e.position.distanceTo(bot.entity.position) < 20
  );

  if(!vehicle){
    bot.chat("❌ مالقيتش " + type);
    return;
  }

  try{
    await bot.pathfinder.goto(
      new (require("mineflayer-pathfinder").goals.GoalNear)(
        vehicle.position.x,
        vehicle.position.y,
        vehicle.position.z,
        1
      )
    );

    await bot.mount(vehicle);

    bot.chat("✅ ركبت " + type);

  }catch(e){
    bot.chat("❌ مقدرتش نركب.");
  }
};
