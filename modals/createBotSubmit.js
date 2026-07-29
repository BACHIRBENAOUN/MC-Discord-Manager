const Storage = require("../managers/StorageManager");

module.exports = async (client, interaction) => {

    let botName =
    interaction.fields.getTextInputValue("botName").trim();

    const ip =
    interaction.fields.getTextInputValue("ip").trim();

    const port =
    Number(
        interaction.fields.getTextInputValue("port")
    );

    let version =
    interaction.fields.getTextInputValue("version").trim();

    if(botName === "")
        botName = "D7OGRA_bot";

    if(version === "")
        version = false;

    // منع إنشاء بوت بنفس الاسم ونفس السيرفر
    if(
        Storage.botExists(
            ip,
            port,
            botName
        )
    ){

        return interaction.reply({

            content:
"❌ يوجد بالفعل بوت بنفس الاسم على هذا السيرفر.\n✏️ غيّر اسم البوت أولاً.",

            ephemeral:true

        });

    }

    Storage.addBot(

        interaction.user.id,

        {

            id: Date.now().toString(),

            owner: interaction.user.id,

            name: botName,

            host: ip,

            port: port,

            version: version,

            auth: "offline",

            status: "offline"

        }

    );

    return interaction.reply({

        content:
`✅ تم إنشاء البوت

🌐 ${ip}:${port}

🤖 ${botName}

📦 الإصدار: ${version || "Auto"}`,

        ephemeral:true

    });

};
