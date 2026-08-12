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
if (attacker.type === "player") {

    const name = attacker.username;
    const hits = (hitCounter.get(name) || 0) + 1;
    hitCounter.set(name, hits);

    if (!bot.usedTaunts) bot.usedTaunts = [];

    const taunts = [
        "ريح راك كبير",
        "كلاتك دودة؟",
        "وقيل صح كلاتك دودة خصك البيديدي نتا",
        "راك حاب المشاكل؟",
        "ضربتك كي البعوضة",
        "اضرب مليح على الأقل"
    ];

    // كل ضربتين فقط
    if (hits % 2 === 0) {

        // إذا استعمل جميع الرسائل يرجع يصفر
        if (bot.usedTaunts.length >= taunts.length)
            bot.usedTaunts = [];

        const available = taunts.filter(t => !bot.usedTaunts.includes(t));

        const msg = available[Math.floor(Math.random() * available.length)];

        bot.usedTaunts.push(msg);

        bot.chat("@" + name + " " + msg);
    }

}else{

            // وحش (مرة كل دقيقة)
            const now = Date.now();

            if(now - lastMobWarning >= 300000){
                lastMobWarning = now;
                bot.chat("يا يما وحش");
            }

        }

    });

    // إذا الصحة ناقصة
    setInterval(()=>{

        if(bot.health && bot.health <= 8){
            bot.chat("حكمتني لاڨريب");
        }

    },300000);

    // ===== رسائل الموت =====

const deathMessages = {
  mob: [
    "خلي الله يبارك اسيدي"
  ],

  fall: [
    "طيحة ما تحسبتش",
  ],

  fire: [
    "ريحة الشايط خرجت مني"
  ],

  drown: [
    "البحر يغلب العوام راك فاهم"
  ],

  player: [
    "@" + "PLAYER" + " وش ربحت ؟ ",
    "@" + "PLAYER" + " حاب المشاكل نتا؟",
    "@" + "PLAYER" + " تفو مدود",
    "@" + "PLAYER" + " راني راجعلك"
  ],
};

bot.on("messagestr", (message) => {
  const msg = message.toLowerCase();

  if (!msg.includes(bot.username.toLowerCase())) return;

  let list = deathMessages.other;

  if (
    msg.includes("slain by") ||
    msg.includes("killed by") ||
    msg.includes("shot by") ||
    msg.includes("blown up by")
  ) {
    const killer = message.split(" by ")[1] || "";
    const player = killer.split(" ")[0];

    if (bot.players[player]) {
      list = deathMessages.player.map(t => t.replace("PLAYER", player));
    } else {
      list = deathMessages.mob;
    }

  } else if (
    msg.includes("fell") ||
    msg.includes("hit the ground")
  ) {
    list = deathMessages.fall;

  } else if (
    msg.includes("burned") ||
    msg.includes("went up in flames") ||
    msg.includes("lava")
  ) {
    list = deathMessages.fire;

  } else if (
    msg.includes("drowned")
  ) {
    list = deathMessages.drown;
  }

    if (Array.isArray(list) && list.length) {
      bot.chat(list[Math.floor(Math.random() * list.length)]);
    }
});
     
    // ===== Debug الوحوش =====
    setInterval(() => {
        if (!bot.entity) return;
        for (const id in bot.entities) {
            const e = bot.entities[id];
            if (
                e !== bot.entity &&
                e.position.distanceTo(bot.entity.position) < 5 &&
                e.type === "hostile"
            ) {
                console.log(
                    "ENTITY =>",
                    e.name,
                    "| type:",
                    e.type,
                    "| kind:",
                    e.kind
                );
            }
        }
    },3000);




    function randomWalk(){

        if(!bot.entity) return;

        // 💤 AFK = ممنوع أي حركة
        if(bot.afkMode) {
            try {
                bot.pathfinder.setGoal(null);
                bot.clearControlStates();
            } catch {}

            return;
        }

        // 📦 لا تخلي randomWalk يخرب التخزين
        if(bot.currentTask !== "idle") return;

        if(bot.combatTarget) return;

        const x =
            bot.entity.position.x +
            (Math.random() * 12 - 6);

        const z =
            bot.entity.position.z +
            (Math.random() * 12 - 6);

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
