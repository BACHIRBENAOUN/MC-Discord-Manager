const createMinecraftBot = require("../bots/createMinecraftBot");
const Storage = require("./StorageManager");

class BotManager {

    constructor(){

        this.bots = new Map();

    }

    start(botData){
console.log("🟢 BotManager.start()");

        if(this.bots.has(botData.id)){

            return false;

        }



        const bot =
        createMinecraftBot(botData);
console.log("🟢 createMinecraftBot called");
        bot.botData = botData;
        this.bots.set(
            botData.id,
            bot
        );

        Storage.addActiveBot({

            host:botData.host,

            port:botData.port,

            name:botData.name

        });

        bot.once("end",()=>{

            this.bots.delete(
                botData.id
            );

            Storage.removeActiveBot(

                botData.host,

                botData.port,

                botData.name

            );

        });

        return true;

    }

stop(id){
    console.trace("STOP CALLED");

    const bot =
    this.bots.get(id);

    if(!bot){

        console.log("البوت غير موجود");

        return false;

    }

    // استرجاع معلومات البوت قبل حذفه
    const botData =
    bot.botData;

    try{

        bot.end("Stopped by manager");
        bot.once("end",()=>{
            if(botData){
                Storage.removeActiveBot(botData.host, botData.port, botData.name);
            }
        });

    }catch(e){

        console.log(e.message);

    }


    return true;

}
    restart(botData){

        this.stop(
            botData.id
        );

        setTimeout(()=>{

            if(!this.bots.has(botData.id)){

                this.start(
                    botData
                );

            }

        },3500);

        return true;

    }

    get(id){

        return this.bots.get(id);

    }

}

module.exports = new BotManager();	

