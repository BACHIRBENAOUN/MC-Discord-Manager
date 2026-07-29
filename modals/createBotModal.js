const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require("discord.js");

module.exports = async (client, interaction) => {

    const modal = new ModalBuilder()
        .setCustomId("create_bot_modal")
        .setTitle("Create Minecraft Bot");

    const botName = new TextInputBuilder()
        .setCustomId("botName")
        .setLabel("اسم البوت (اختياري)")
        .setPlaceholder("D7OGRA_bot")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

    const ip = new TextInputBuilder()
        .setCustomId("ip")
        .setLabel("Server IP")
        .setPlaceholder("play.server.com")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const port = new TextInputBuilder()
        .setCustomId("port")
        .setLabel("Server Port")
        .setPlaceholder("25565")
        .setValue("")
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

    const version = new TextInputBuilder()
        .setCustomId("version")
        .setLabel("Minecraft Version")
        .setPlaceholder("مثال: 1.21.1 , 1.20.1")
        .setStyle(TextInputStyle.Short)
        .setRequired(false);

    modal.addComponents(
        new ActionRowBuilder().addComponents(botName),
        new ActionRowBuilder().addComponents(ip),
        new ActionRowBuilder().addComponents(port),
        new ActionRowBuilder().addComponents(version)
    );

    await interaction.showModal(modal);

};
