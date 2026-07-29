const {
    ActionRowBuilder,
    StringSelectMenuBuilder
} = require("discord.js");

const Storage = require("../managers/StorageManager");

module.exports = async (client, interaction) => {

    const bots =
    Storage.getBots(
        interaction.user.id
    );

    if(!bots.length){

        if(interaction.deferred){

            return interaction.editReply({

                content:"❌ لا يوجد بوتات",

                components:[]

            });

        }

        if(interaction.replied){

            return interaction.followUp({

                content:"❌ لا يوجد بوتات",

                ephemeral:true

            });

        }

        return interaction.reply({

            content:"❌ لا يوجد بوتات",

            ephemeral:true

        });

    }

    const menu =
    new StringSelectMenuBuilder()

    .setCustomId("bot_select")

    .setPlaceholder("⠀⠀⠀⠀⠀⠀⠀🤖 اختر بوتاً⠀⠀⠀⠀");

    for(const bot of bots){

        menu.addOptions({

            label: bot.name,

            description: `${bot.host}:${bot.port}`,

            value: bot.id

        });

    }

    const row =
    new ActionRowBuilder()

    .addComponents(menu);

    const payload = {

        content:" ",

        components:[
            row
        ],

        ephemeral:true

    };

    if(interaction.deferred){

        return interaction.editReply(payload);

    }

    if(interaction.replied){

        return interaction.followUp(payload);

    }

    return interaction.reply(payload);

};
