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
# ⠀⠀⠀⠀⠀⠀ ${bot.status === "online"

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

// Settings

if(interaction.customId === "settings"){

    return interaction.reply({

        content:"⚙️ الإعدادات قيد التطوير",

        ephemeral:true

    });

}

// Help

if(interaction.customId === "help"){

    const helpEmbed = new EmbedBuilder()

    .setColor("#00bfff")

    .setTitle("<:help:1530480525788319865> مركز المساعدة")

    .setDescription(`
# دليل المساعدة والدعم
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

}

    // Delete Bot

if(interaction.customId.startsWith("delete_")){

    const id =
    interaction.customId.replace(
        "delete_",
        ""
    );

    return interaction.update({

        content:"⚠️ هل أنت متأكد من حذف هذا البوت؟",

        embeds:[],

        components:[

            new ActionRowBuilder()

            .addComponents(

                new ButtonBuilder()

                .setCustomId(`confirm_delete_${id}`)

                .setLabel(" ")
                .setEmoji("1530486334786109551")
                .setStyle(ButtonStyle.Danger),

                new ButtonBuilder()

                .setCustomId("cancel_delete")

                .setLabel(" ")
                .setEmoji("1530486416222715988")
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

}

    // Cancel Delete

    if(interaction.customId === "cancel_delete"){

        return interaction.update({

            content:"❎ تم إلغاء الحذف.",

            embeds:[],

            components:[]

        });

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

    return interaction.update(
        buildBotPanel(updatedBot)
    );

}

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

            return interaction.update({

                content:"❌ البوت غير موجود",

                components:[]

            });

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

    return interaction.update({

        content:
"❌ يوجد بالفعل بوت بنفس الاسم على هذا السيرفر.\n✏️ يرجى اختيار اسم آخر.",

        components:[]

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

        return interaction.update({

            content:

`✅ تم إنشاء البوت

🌐 ${ip}:${port}

🤖 ${temp?.botName || "D7OGRA_bot"}

📦 الإصدار: ${temp?.version || "Auto"}

🔐 ${auth==="offline" ? "🟡 مكرر" : "🟢 أصلية"}`,

            components:[]

        });

    }

}



} catch(err){

    console.log(err);

    if(!interaction.replied){

        interaction.reply({

            content:"❌ حدث خطأ في البوت",

            ephemeral:true

        }).catch(()=>{});

    }

}
};


