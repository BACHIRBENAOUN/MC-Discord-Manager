const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("panel")
        .setDescription("D7OGRA Bot Control Panel"),

    async execute(interaction) {

        const embed = new EmbedBuilder()

            .setColor("#00bfff")

            .setTitle("<:bot:1530525453637390347> D7OGRA BOT MANAGER")

            .setDescription(`
**👋 مرحباً بك في لوحة التحكم**

استخدم الأزرار الموجودة بالأسفل للتنقل بين الأقسام.
`)

.setImage("https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/refs/heads/main/Picsart_26-07-25_20-07-18-128.jpg")


        .setFooter({
    text: " D7OGRA | Developed by D7OGRA",
    iconURL: "https://raw.githubusercontent.com/BACHIRBENAOUN/verification.png/main/12559876.png"
})

        const buttons = new ActionRowBuilder()

            .addComponents(

                new ButtonBuilder()
                    .setCustomId("create_bot")
                    .setLabel(" ")
                    .setEmoji("1530480618402742386")
                    .setStyle(ButtonStyle.Success),

                new ButtonBuilder()
                    .setCustomId("my_bots")
                    .setLabel(" ")
                    .setEmoji("1530480415419273266")
                    .setStyle(ButtonStyle.Primary),

                new ButtonBuilder()
                    .setCustomId("settings")
                    .setLabel(" ")
                    .setEmoji("1530537078797111446")
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId("help")
                    .setLabel(" ")
                    .setEmoji("1530480525788319865")
                    .setStyle(ButtonStyle.Secondary),
            );

        await interaction.reply({

            embeds: [embed],

            components: [buttons]

        });

    }

};
