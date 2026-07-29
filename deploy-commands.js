const fs = require("fs");
const path = require("path");

const { REST, Routes } = require("discord.js");

const config = require("./config");

const commands = [];

const commandsPath = path.join(__dirname, "commands");

const files = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

for (const file of files) {

    const command = require(path.join(commandsPath, file));

    if (command.data)
        commands.push(command.data.toJSON());

}

const rest = new REST({ version: "10" }).setToken(config.token);

(async () => {

    try {

        console.log("📤 Registering Slash Commands...");

        await rest.put(

            Routes.applicationCommands(config.clientId),

            {
                body: commands
            }

        );

        console.log("✅ Slash Commands Registered.");

    } catch (err) {

        console.error(err);

    }

})();
