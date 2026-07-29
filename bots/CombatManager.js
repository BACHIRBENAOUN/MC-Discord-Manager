const { goals } = require("mineflayer-pathfinder");

module.exports = function setupCombat(bot){

    let state = "IDLE";
    let target = null;
    let attackCooldown = 0;

    const HOSTILE = [
        "zombie",
        "zombie_villager",
        "husk",
        "drowned",
        "skeleton",
        "stray",
        "creeper",
        "spider",
        "cave_spider",
        "witch",
        "pillager",
        "vindicator",
        "evoker",
        "ravager",
        "slime",
        "magma_cube",
        "blaze",
        "ghast",
        "phantom",
        "guardian",
        "elder_guardian",
        "hoglin",
        "zoglin",
        "piglin_brute",
        "enderman",
        "silverfish",
        "endermite",
        "warden"
    ];

    function isHostile(entity){

        if(!entity) return false;

        const name = (entity.name || "").toLowerCase();

        if(HOSTILE.includes(name))
            return true;

        if(
            entity.kind &&
            entity.kind.toLowerCase().includes("hostile")
        )
            return true;

        if(entity.type === "hostile")
            return true;

        return false;
    }

    function nearestEnemy(){

        return bot.nearestEntity(e=>{

            if(!isHostile(e))
                return false;

            return e.position.distanceTo(
                bot.entity.position
            ) <= 4;

        });

    }

    function clearTarget(){

        target = null;
          bot.combatTarget = null;
        state = "IDLE";
        bot.clearControlStates();
        bot.pathfinder.setGoal(null);

    }


    bot.on("physicsTick", async()=>{


        attackCooldown++;

        if(
            !target ||
            !target.isValid ||
            target.position.distanceTo(bot.entity.position)>6
        ){
            target = nearestEnemy();
              bot.combatTarget = target;
        }

        if(!target){
            if(state !== "IDLE"){
                clearTarget();
            }
            return;
        }


        try{

            const weapon = bot.inventory.items().find(i=>
                i.name.includes("sword") ||
                i.name.includes("axe")
            );

            if(
                weapon &&
                (!bot.heldItem || bot.heldItem.name!==weapon.name)
            ){
                await bot.equip(weapon,"hand");
            }

        }catch{}

        await bot.lookAt(
            target.position.offset(0,1,0),
            true
        );

        const dist = bot.entity.position.distanceTo(target.position);

        if(dist>2.2){

            if(state !== "CHASE"){
                state = "CHASE";
                bot.pathfinder.setGoal(
                    new goals.GoalNear(
                        target.position.x,
                        target.position.y,
                        target.position.z,
                        1
                    )
                );
            }

        }else{
            bot.pathfinder.setGoal(null);
            bot.clearControlStates();
            state = "ATTACK";
            if(attackCooldown>=8){
                attackCooldown=0;
                try{
                    await bot.attack(target);
                    console.log("🗡️ Attack:",target.name);
                }catch{}
            }
        }



    });

};
