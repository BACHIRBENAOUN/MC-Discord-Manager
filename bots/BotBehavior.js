module.exports = function setupBehavior(bot){

    const hitCounter = new Map();
    let lastMobWarning = 0;

   let didRegister = false;
let didLogin = false;

    // رسائل الموت
    bot.on("messagestr",(message)=>{

        const msg = message.toLowerCase();

        if(msg.includes(bot.username.toLowerCase())) return;

        if(
            msg.includes("was slain") ||
            msg.includes("was shot") ||
            msg.includes("was blown up") ||
            msg.includes("fell") ||
            msg.includes("burned") ||
            msg.includes("drowned") ||
            msg.includes("died")
        ){
            bot.chat("يا لطيف الله يرحمك");
        }

    });

    bot.on("messagestr",(message)=>{
        const msg = message.toLowerCase();

        if(!didRegister && (msg.includes("register") || msg.includes("/register"))){
            didRegister=true;
            console.log("📌 Register detected");
            setTimeout(()=>bot.chat("/register 123456 123456"),1000);
        }

        if(!didLogin && (msg.includes("login") || msg.includes("/login"))){
            didLogin=true;
            console.log("📌 Login detected");
            setTimeout(()=>bot.chat("/login 123456"),1000);
        }

    });


    // إذا تلقى ضربة
    bot.on("entityHurt",(entity)=>{

        if(entity !== bot.entity) return;

        const attacker = bot.nearestEntity(e =>
            e !== bot.entity &&
            e.position.distanceTo(bot.entity.position) < 3
        );

        if(!attacker) return;

        // لاعب
        if(attacker.type === "player"){

            const name = attacker.username;
            const hits = (hitCounter.get(name) || 0) + 1;

            hitCounter.set(name,hits);

            if(hits === 1){
                bot.chat("@" + name + " ريح راك كبير");
            }else if(hits === 2){
                bot.chat("@" + name + " كلاتك دودة؟");
            }else{
                bot.chat("@" + name + " وقيل صح كلاتك دودة خصك البيديدي نتا");
            }

        }else{

            // وحش (مرة كل دقيقة)
            const now = Date.now();

            if(now - lastMobWarning >= 60000){
                lastMobWarning = now;
                bot.chat("يا يما ساعدوني كاين وحش هنا");
            }

        }

    });

    // إذا الصحة ناقصة
    setInterval(()=>{

        if(bot.health && bot.health <= 8){
            bot.chat("حكمتني لاڨريب");
        }

    },15000);

    // إذا جاع وما عندوش أكل
    setInterval(()=>{

        if(bot.food <= 6){

            const food = bot.inventory.items().find(i=>i.foodPoints);

            if(!food){
                bot.chat("اعطونا ناكلو اجماعة راني ميت بالجوع");
            }

        }

    },10000);

    // إذا مات البوت





    // ===== Debug الوحوش =====
    setInterval(() => {
        if (!bot.entity) return;
        for (const id in bot.entities) {
            const e = bot.entities[id];
            if (e !== bot.entity && e.position.distanceTo(bot.entity.position) < 5) {
                console.log("ENTITY =>", e.name, "| type:", e.type, "| kind:", e.kind);
            }
        }
    },3000);




    function randomWalk(){
        if(!bot.entity) return;
        if(bot.combatTarget) return;

        const x = bot.entity.position.x + (Math.random() * 12 - 6);
        const z = bot.entity.position.z + (Math.random() * 12 - 6);

        bot.pathfinder.setGoal(
            new (require("mineflayer-pathfinder").goals.GoalNear)(
                x,
                bot.entity.position.y,
                z,
                1
            )
        );
    }

    setInterval(randomWalk,15000);
};
