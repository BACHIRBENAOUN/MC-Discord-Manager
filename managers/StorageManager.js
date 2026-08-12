const fs = require("fs");
const path = require("path");

const usersFolder = path.join(
    __dirname,
    "..",
    "users"
);

const activeBotsFile = path.join(
    __dirname,
    "..",
    "data",
    "activeBots.json"
);

if (!fs.existsSync(usersFolder)) {
    fs.mkdirSync(usersFolder);
}

const dataFolder = path.join(
    __dirname,
    "..",
    "data"
);

if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
}

if (!fs.existsSync(activeBotsFile)) {
    fs.writeFileSync(
        activeBotsFile,
        "[]"
    );
}

class StorageManager {

    getFile(userId) {

        return path.join(
            usersFolder,
            `${userId}.json`
        );

    }

      getBots(userId) {

          const file = this.getFile(userId);

          if (!fs.existsSync(file)) {
              return [];
          }

          const bots = JSON.parse(fs.readFileSync(file));

          let changed = false;

          for (const bot of bots) {
              if (!bot.settings) {
                  bot.settings = {
                      controlMode: "owner",
                      ownerMinecraft: "",
                      allowedPlayers: []
                  };
                  changed = true;
              }
          }

          if (changed) {
              fs.writeFileSync(file, JSON.stringify(bots, null, 4));
          }

          return bots;

      }

    addBot(userId, botData) {

        const bots =
        this.getBots(userId);

  bots.push({
    ...botData,
    settings: {
      controlMode: "owner",
      ownerMinecraft: "",
      allowedPlayers: [],
      ...botData.settings
    }
  });

        fs.writeFileSync(

            this.getFile(userId),

            JSON.stringify(
                bots,
                null,
                4
            )

        );

    }

    updateBot(userId, id, data) {

        const bots =
        this.getBots(userId);

        const index =
        bots.findIndex(
            b => b.id == id
        );

        if (index === -1)
            return false;

        bots[index] = {

            ...bots[index],

            ...data

        };

        fs.writeFileSync(

            this.getFile(userId),

            JSON.stringify(
                bots,
                null,
                4
            )

        );

        return true;

    }

    deleteBot(userId, id) {

        let bots =
        this.getBots(userId);

        bots =
        bots.filter(
            b => b.id != id
        );

        fs.writeFileSync(

            this.getFile(userId),

            JSON.stringify(
                bots,
                null,
                4
            )

        );

    }

    // ==========================
    // ACTIVE BOTS
    // ==========================

    getActiveBots() {

        return JSON.parse(
            fs.readFileSync(activeBotsFile)
        );

    }

    addActiveBot(bot) {

        const bots =
        this.getActiveBots();

        bots.push(bot);

        fs.writeFileSync(
            activeBotsFile,
            JSON.stringify(
                bots,
                null,
                4
            )
        );

    }

    removeActiveBot(host, port, name) {

        let bots =
        this.getActiveBots();

        bots = bots.filter(
            b =>
                !(
                    b.host === host &&
                    b.port === port &&
                    b.name.toLowerCase() === name.toLowerCase()
                )
        );

        fs.writeFileSync(
            activeBotsFile,
            JSON.stringify(
                bots,
                null,
                4
            )
        );

    }


// ==========================
// CHECK DUPLICATE BOT
// ==========================

botExists(host, port, name){

    const files = fs.readdirSync(usersFolder);

    for(const file of files){

        const bots = JSON.parse(
            fs.readFileSync(
                path.join(usersFolder, file)
            )
        );

        const exists = bots.find(

            b =>
                b.host === host &&
                Number(b.port) === Number(port) &&
                b.name.toLowerCase() === name.toLowerCase()

        );

        if(exists){

            return true;

        }

    }

    return false;

}
}
module.exports =
new StorageManager();
