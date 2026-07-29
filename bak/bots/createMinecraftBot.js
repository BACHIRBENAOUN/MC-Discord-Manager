const mineflayer = require("mineflayer");

module.exports = function createMinecraftBot(botData){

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

        hideErrors: false

    });

    bot.once("login",()=>{

        console.log(
            `🔐 Login: ${bot.username}`
        );

    });

    bot.once("spawn",()=>{

        console.log(`✅ ${bot.username} دخل السيرفر`);

        setTimeout(() => {
            console.log("🎨 Sending skin command...");
            bot.chat('/skin url https://minesk.in/c1aaef47addd4305a55c3e71ff3f956c slim');
        }, 5000);

    });

    bot.on("kicked",(reason)=>{

        console.log("❌ تم طرد البوت");

        try{

            console.log(
                JSON.stringify(reason)
            );

        }catch{

            console.log(reason);

        }

    });

    bot.on("error",(err)=>{

        console.log(
            "❌ Minecraft Error:"
        );

        console.log(
            err.message
        );

    });

    bot.on("end",()=>{

        console.log(
            "🔴 البوت خرج من السيرفر"
        );

    });

    bot.on("chat",(username,message)=>{

        console.log(
            `[CHAT] ${username}: ${message}`
        );

    });

    return bot;

};
