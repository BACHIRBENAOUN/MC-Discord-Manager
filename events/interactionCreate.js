const {
    ActionRowBuilder,
    StringSelectMenuBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require("discord.js");
const fs = require("fs");
const path = require("path");

function buildBotPanel(bot){

    const embed =
    new EmbedBuilder()

    .setColor(
        bot.status === "online"
        ? "#2ecc71"
        : "#00bfff"
    )

    .setTitle(`<:bot:1530525453637390347> ${bot.name}`)

.setDescription(
` ***server*** <:server:1530524602139283597> :
⠀\`${bot.host}:${bot.port}\`
 ***version*** <:version:1530614128668971170> :
⠀⠀⠀⠀⠀⠀⠀⠀\`${bot.version || "Auto"}\`
 ***status*** <:status:1530614530504392926> :
// ⠀⠀⠀⠀⠀⠀ ${bot.status === "online"

? "<:online:1530532147000115334>"
: "<:Offline:1530532383898734654>"
}`
)

.setFooter({
    text: " D7OGRA | Developed by D7OGRA",
    iconURL: "https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/main/12559876.png"
});	
    let rows = [];

    if(bot.status === "online"){

     rows = [

new ActionRowBuilder()
.addComponents(

    new ButtonBuilder()
    .setCustomId(`stop_${bot.id}`)
    .setEmoji("1530480955175735398")
    .setLabel(" ")
    .setStyle(ButtonStyle.Danger),

    new ButtonBuilder()
    .setCustomId(`restart_${bot.id}`)
    .setEmoji("1530482928419864657")
    .setLabel(" ")
    .setStyle(ButtonStyle.Primary)

)

];

    }else{

        rows = [

            new ActionRowBuilder()

            .addComponents(

                new ButtonBuilder()

               .setCustomId(`start_${bot.id}`)
               .setEmoji("1530481169911644253")
               .setLabel(" ")
               .setStyle(ButtonStyle.Success),

                new ButtonBuilder()

                .setCustomId(`edit_${bot.id}`)

                .setLabel(" ")
                .setEmoji("1530483012163338340")

                .setStyle(ButtonStyle.Primary),

                new ButtonBuilder()

                .setCustomId(`delete_${bot.id}`)

                .setLabel(" ")
                .setEmoji("1530480119561584671")

                .setStyle(ButtonStyle.Danger)

            )

        ];

    }

    return {

        embeds:[embed],

        components:rows

    };

}

const Storage = require("../managers/StorageManager");


module.exports = async (client, interaction) => {


try {
console.log("CUSTOM ID:", interaction.customId);
console.log("INTERACTION:", interaction.type);



/*
========================
SLASH COMMANDS
========================
*/

if(interaction.isChatInputCommand()){


    const command =
    client.commands.get(
        interaction.commandName
    );


    if(!command) return;


    return command.execute(
        interaction
    );


}




/*
========================
BUTTONS
========================
*/

if (interaction.isStringSelectMenu()) {

    if (interaction.customId === "bot_select") {
        const id = interaction.values[0];
        const bot = Storage.getBots(interaction.user.id).find(b => String(b.id) === String(id));
        if (!bot) {
            return interaction.reply({
                content: "❌ البوت غير موجود.",
                ephemeral: true
            });
        }
        return interaction.update(buildBotPanel(bot));
    }

    if (interaction.customId === "settings_select_bot") {

        const id = interaction.values[0];
        const botData = Storage.getBots(interaction.user.id).find(b => String(b.id) === String(id));

        if (!botData) {
            return interaction.reply({
                content:"❌ البوت غير موجود.",
                ephemeral:true
            });
        }

        const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`settings_mode_${id}`).setLabel("👤 وضع التحكم").setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`settings_owner_${id}`).setLabel("🎮 اسم المالك").setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`settings_players_${id}`).setLabel("➕ اللاعبين المسموح لهم").setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`panel_${id}`).setLabel("⬅ رجوع").setStyle(ButtonStyle.Danger)
        );

        return interaction.update({
            content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
            components: [row1, row2]
        });
    }
}

if(interaction.isButton()){

    // فتح Create Bot

    if(interaction.customId === "create_bot"){

        const modal =
        require("../modals/createBotModal");

        return modal(
            client,
            interaction
        );

    }



    // My Bots

    if(interaction.customId === "my_bots"){

        const myBots =
        require("../buttons/my_bots");

        return myBots(
            client,
            interaction
        );

    }

// SETTINGS

// soon

// SETTINGS MODE

if (interaction.customId.startsWith("settings_mode_")) {

    const id = interaction.customId.replace("settings_mode_", "");

    const {
        ActionRowBuilder,
        StringSelectMenuBuilder
    } = require("discord.js");

    const row = new ActionRowBuilder().addComponents(

        new StringSelectMenuBuilder()
            .setCustomId(`settings_mode_select_${id}`)
            .setPlaceholder("اختر وضع التحكم")
            .addOptions(
                {
                    label: "👑 المالك فقط",
                    value: "owner"
                },
                {
                    label: "👥 القائمة البيضاء",
                    value: "whitelist"
                },
                {
                    label: "🌍 الجميع",
                    value: "everyone"
                }
            )

    );

    return interaction.reply({

        content: "👤 اختر وضع التحكم",

        components: [row],

        ephemeral: true

    });

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

if (
    interaction.isStringSelectMenu() &&
    interaction.customId.startsWith("settings_mode_select_")
) {

    const id = interaction.customId.replace(
        "settings_mode_select_",
        ""
    );

    const mode = interaction.values[0];

    const bot = Storage
        .getBots(interaction.user.id)
        .find(b => String(b.id) === String(id));

    if (!bot) {
        return interaction.reply({
            content: "❌ البوت غير موجود.",
            ephemeral: true
        });
    }

    Storage.updateBot(

        interaction.user.id,

        id,

        {

            settings: {

                ...bot.settings,

                controlMode: mode

            }

        }

    );

return interaction.update({
    content: `✅ تم تغيير وضع التحكم إلى: ${mode}`,
    components: []
});

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}


// =========================
// OWNER NAME
// =========================

if (interaction.customId.startsWith("settings_owner_")) {

    const id = interaction.customId.replace("settings_owner_", "");

    const {
        ModalBuilder,
        TextInputBuilder,
        TextInputStyle,
        ActionRowBuilder
    } = require("discord.js");

    const modal = new ModalBuilder()
        .setCustomId(`owner_modal_${id}`)
        .setTitle("🎮 اسم المالك");

    const input = new TextInputBuilder()
        .setCustomId("owner_name")
        .setLabel("اسمك داخل اللعبة")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    modal.addComponents(
        new ActionRowBuilder().addComponents(input)
    );

    return interaction.showModal(modal);

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("owner_modal_")
) {

    const id = interaction.customId.replace(
        "owner_modal_",
        ""
    );

    const owner =
        interaction.fields.getTextInputValue("owner_name");

    const bot = Storage
        .getBots(interaction.user.id)
        .find(b => String(b.id) === String(id));

    if (!bot) {
        return interaction.reply({
            content: "❌ البوت غير موجود.",
            ephemeral: true
        });
    }

    Storage.updateBot(
        interaction.user.id,
        id,
        {
            settings: {
                ...bot.settings,
                ownerMinecraft: owner
            }
        }
    );

    return interaction.reply({
        content: `✅ تم حفظ اسم المالك: ${owner}`,
        ephemeral: true
    });

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

// =========================
// ALLOWED PLAYERS
// =========================

if (interaction.customId.startsWith("settings_players_")) {

    const id = interaction.customId.replace(
        "settings_players_",
        ""
    );

    const {
        ModalBuilder,
        TextInputBuilder,
        TextInputStyle,
        ActionRowBuilder
    } = require("discord.js");

    const modal = new ModalBuilder()
        .setCustomId(`players_modal_${id}`)
        .setTitle("➕ اللاعبين المسموح لهم");

    const input = new TextInputBuilder()
        .setCustomId("players")
        .setLabel("اسم واحد أو أكثر (افصل بينهم بفاصلة ,)")
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder("Steve, Alex, D7OGRA")
        .setRequired(true);

    modal.addComponents(
        new ActionRowBuilder().addComponents(input)
    );

    return interaction.showModal(modal);

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("players_modal_")
) {

    const id = interaction.customId.replace(
        "players_modal_",
        ""
    );

    const players = interaction.fields
        .getTextInputValue("players")
        .split(",")
        .map(x => x.trim())
        .filter(Boolean);

    const bot = Storage
        .getBots(interaction.user.id)
        .find(b => String(b.id) === String(id));

    if (!bot) {
        return interaction.reply({
            content: "❌ البوت غير موجود.",
            ephemeral: true
        });
    }

    Storage.updateBot(
        interaction.user.id,
        id,
        {
            settings: {
                ...bot.settings,
                allowedPlayers: players
            }
        }
    );

    return interaction.reply({

        content:
`✅ تم حفظ القائمة البيضاء.

عدد اللاعبين:
${players.length}

الأسماء:
${players.join(", ")}`,

        ephemeral: true

    });

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}



// Help

if(interaction.customId === "help"){

    const helpEmbed = new EmbedBuilder()

    .setColor("#00bfff")

    .setTitle("<:help:1530480525788319865> مركز المساعدة")

    .setDescription(`
// دليل المساعدة والدعم
**كل ما تحتاج معرفته عن البوت**

▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
### <:create:1530480618402742386> إنشاء بوت
• اختر اسم مناسب للبوت.
• تجنب الرموز أو الأسماء غير المدعومة.
• اختر إصدار Minecraft يناسب اصدار السيرفر.
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
### <:start:1530481169911644253> تشغيل البوت
• تأكد أن البوت Offline قبل تشغيله.
• لا يمكن تشغيل نفس البوت مرتين.
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
### <:server:1530480298100396063> مشاكل الاتصال
• تأكد من صحة الـ IP.
• تأكد من الـ Port.
• تأكد أن إصدار البوت يطابق إصدار السيرفر.
• تأكد أن السيرفر يعمل.
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
### <:no:1530486416222715988> إذا لم يدخل البوت
• تأكد من عدم وجود Plugins تمنع البوتات (AntiBot).
• تأكد أن اسم البوت صالح.
• تأكد أن السيرفر ليس ممتلئاً.
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬
### <:note:1531656021909704734> ملاحظات
• لا يمكن تشغيل بوتين بنفس الاسم داخل نفس السيرفر.
• يمكن استخدام نفس الاسم في سيرفر مختلف.
• إذا واجهت مشكلة ولم تجد الحل، تواصل مع المطور.
### <:help:1530480525788319865> ماذا تفعل الأزرار؟:
`)

.setImage("https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/refs/heads/main/IMG_20260728_130333.png")

.setFooter({

    text:"© D7OGRA | Developed by D7OGRA",

    iconURL:"https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/refs/heads/main/12559876.png"

});


    const helpEmbed2 = new EmbedBuilder()

    .setColor("#00bfff")

    .setDescription(`
**• إذا ظهرت لك هذه الرسالة بعد الضغط على أحد الأزرار**
**• أعد الضغط على الزر مرة أخرى**
### <:error:1531658304923893951> ملاحظة:
إذا استمرت المشكلة ، يعني ان استضافة البوت متوقفة وستُصلح في اقرب وقت
`)

.setImage("https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/refs/heads/main/IMG_20260728_130546.png")

.setFooter({

    text:"© D7OGRA | Developed by D7OGRA",

    iconURL:"https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/refs/heads/main/12559876.png"

});


    return interaction.reply({

        embeds:[helpEmbed, helpEmbed2],

        ephemeral:true

    });

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

    // Delete Bot

if (interaction.customId.startsWith("delete_")) {

    const id = interaction.customId.replace("delete_", "");

    return interaction.update({
        content: "⚠️ هل أنت متأكد من حذف هذا البوت؟",
        embeds: [],
        components: [
            new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`confirm_delete_${id}`)
                    .setLabel("✅ نعم")
                    .setStyle(ButtonStyle.Danger),

                new ButtonBuilder()
                    .setCustomId("my_bots")
                    .setLabel("❌ لا")
                    .setStyle(ButtonStyle.Secondary)
            )
        ]
    });
}

// Confirm Delete

if(interaction.customId.startsWith("confirm_delete_")){

    const id =
    interaction.customId.replace(
        "confirm_delete_",
        ""
    );

    Storage.deleteBot(
        interaction.user.id,
        id
    );

    await interaction.update({

        content:"🗑️ تم حذف البوت بنجاح.",

        embeds:[],

        components:[]

    });

    setTimeout(async()=>{

        try{

            await interaction.deleteReply();

        }catch{}

    },3000);

    return;

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

    // Cancel Delete

    if(interaction.customId === "cancel_delete"){

console.log("UPDATE MENU...");


    }



    // Edit Bot

    if(interaction.customId.startsWith("edit_")){

        return interaction.reply({

            content:"✏️ نظام التعديل سنضيفه في الخطوة القادمة.",

            ephemeral:true

        });

    }


/*
========================
BOT CONTROL
========================
*/

if(interaction.customId.startsWith("start_")){

    const id =
    interaction.customId.replace(
        "start_",
        ""
    );

    const bots =
    Storage.getBots(
        interaction.user.id
    );

    const botData =
    bots.find(
        b=>b.id===id
    );

    if(!botData){

        return interaction.reply({

            content:"❌ البوت غير موجود",

            ephemeral:true

        });

    }

const BotManager =
require("../managers/BotManager");

BotManager.start(botData);


Storage.updateBot(

    interaction.user.id,

    id,

    {

        status:"online"

    }

);

    const updatedBot =
    Storage.getBots(interaction.user.id)
    .find(b=>b.id===id);

    return interaction.update(
        buildBotPanel(updatedBot)
    );

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}



if(interaction.customId.startsWith("stop_")){

    const id =
    interaction.customId.replace(
        "stop_",
        ""
    );

    const BotManager =
    require("../managers/BotManager");

    BotManager.stop(id);

setTimeout(()=>{

    Storage.updateBot(
        interaction.user.id,
        id,
        {
            status:"offline"
        }
    );

    const updatedBot =
    Storage.getBots(interaction.user.id)
    .find(b=>b.id===id);

    interaction.editReply(
        buildBotPanel(updatedBot)
    ).catch(()=>{});

},1500);

return interaction.deferUpdate();

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}



if(interaction.customId.startsWith("restart_")){

    const id =
    interaction.customId.replace(
        "restart_",
        ""
    );

    const bots =
    Storage.getBots(
        interaction.user.id
    );

    const botData =
    bots.find(
        b=>b.id===id
    );

    if(!botData){

        return interaction.reply({

            content:"❌ البوت غير موجود",

            ephemeral:true

        });

    }

    const BotManager =
    require("../managers/BotManager");

    BotManager.restart(botData);

    Storage.updateBot(
        interaction.user.id,
        id,
        {
            status:"online"
        }
    );

    const updatedBot =
    Storage.getBots(interaction.user.id)
    .find(b=>b.id===id);

    return interaction.update(buildBotPanel(updatedBot));
} // end restart
    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}


/*
========================
MODAL
========================
*/

if(interaction.isModalSubmit()){

    if(interaction.customId === "create_bot_modal"){

        const createBotSubmit =
        require("../modals/createBotSubmit");

        return createBotSubmit(
            client,
            interaction
        );

    }

if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("owner_modal_")
) {

    const id = interaction.customId.replace("owner_modal_", "");

    const owner =
    interaction.fields.getTextInputValue("owner_name");

    const bot =
    Storage.getBots(interaction.user.id)
    .find(b => b.id === id);

    Storage.updateBot(

        interaction.user.id,

        id,

        {

            settings: {

                ...bot.settings,

                ownerMinecraft: owner

            }

        }

    );

    return interaction.reply({

        content:`✅ تم حفظ اسم المالك: ${owner}`,

        ephemeral:true

    });

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}



/*
========================
SELECT MENU
========================
*/

if(interaction.isStringSelectMenu()){

    if(interaction.customId === "bot_select"){

        const botId =
        interaction.values[0];

        const bots =
        Storage.getBots(
            interaction.user.id
        );

        const bot =
        bots.find(
            b=>b.id===botId
        );

        if(!bot){

console.log("UPDATE MENU...");


        }
return interaction.update(
    buildBotPanel(bot)
);

    }

    if(interaction.customId.startsWith("auth_")){

        const data =
        interaction.customId
        .replace("auth_","")
        .split("_");

        const ip =
        data[0];

        const port =
        data[1];

        const auth =
        interaction.values[0];

        const temp =
        client.createBotCache?.get(
            interaction.user.id
        );

if(duplicate){

    client.createBotCache?.delete(
        interaction.user.id
    );

console.log("UPDATE MENU...");


    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}

        Storage.addBot(

            interaction.user.id,

            {

                id:
                Date.now().toString(),

                owner:
                interaction.user.id,

                name:
                temp?.botName || "D7OGRA_bot",

                host:
                ip,

                port:
                Number(port),

                version:
                temp?.version || false,

                auth:
                auth,

                status:
                "offline"

            }

        );

        client.createBotCache?.delete(
            interaction.user.id
        );

console.log("UPDATE MENU...");


    }

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}



} catch(err){

    console.log(err);

    if(!interaction.replied){

        interaction.reply({

            content:"❌ حدث خطأ في البوت",

            ephemeral:true

        }).catch(()=>{});

    }

    return interaction.update({
        content: `⚙️ إعدادات البوت\n\nاختر الشيء الذي تريد تعديله.`,
    });
}
};


