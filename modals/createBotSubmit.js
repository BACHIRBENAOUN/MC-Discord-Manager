const Storage = require("../managers/StorageManager");

module.exports = async (client, interaction) => {

    let botName =
    interaction.fields.getTextInputValue("botName").trim();

    const ownerMinecraft =
    interaction.fields.getTextInputValue("ownerMinecraft").trim();


const address =
interaction.fields.getTextInputValue("ip").trim();

let host = address;
let port = 25565;

if (address.includes(":")) {
    const parts = address.split(":");
    host = parts[0].trim();
    port = Number(parts[1]) || 25565;
}

    let version =
    interaction.fields.getTextInputValue("version").trim();

    if(botName === "")
        botName = "D7OGRA_bot";

    if(version === "")
        version = false;

    // منع إنشاء بوت بنفس الاسم ونفس السيرفر
    if(
          Storage.botExists(
              host,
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

            host: host,

            port: port,

            version: version,

            auth: "offline",

            status: "offline",

            settings: {
                ownerMinecraft: ownerMinecraft,
                controlMode: "owner",
                allowedPlayers: []
            }

        }

    );

    return interaction.reply({

        content:
`✅ تم إنشاء البوت

🌐 ${host}:${port}

🤖 ${botName}

📦 الإصدار: ${version || "Auto"}`,

        ephemeral:true

    });

};
