const fs = require("fs");
const path = require("path");

const {
    Client,
    GatewayIntentBits,
    Collection
} = require("discord.js");


const config = require("./config");


console.log("🚀 Starting D7OGRA_Bot...");


const client = new Client({

    intents: [

        GatewayIntentBits.Guilds

    ]

});



client.commands = new Collection();



// ======================
// LOAD COMMANDS
// ======================

const commandsPath = path.join(
    __dirname,
    "commands"
);


if(fs.existsSync(commandsPath)){


    const commandFiles = fs.readdirSync(commandsPath)
    .filter(file => file.endsWith(".js"));



    for(const file of commandFiles){


        try{


            const command =
            require(
                path.join(commandsPath,file)
            );



            if(command.data && command.execute){


                client.commands.set(
                    command.data.name,
                    command
                );


                console.log(
                    `✅ Command loaded: ${command.data.name}`
                );


            }



        }catch(err){


            console.log(
                `❌ Command error ${file}`
            );


            console.log(err.message);


        }



    }



}






// ======================
// READY
// ======================


client.once("ready", async () => {

    console.clear();

    // نعطيه نصف ثانية باش يتحدث الكاش
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log("====================================");
    console.log("🤖 D7OGRA_Bot");
    console.log(`✅ Logged in as ${client.user.tag}`);
    console.log(`📡 Servers: ${client.guilds.cache.size}`);
    console.log("====================================");

});






// ======================
// INTERACTIONS
// ======================


const interactionHandler =
require("./events/interactionCreate");



client.on(
"interactionCreate",
async interaction=>{


try{



if(interaction.isChatInputCommand()){


const command =
client.commands.get(
interaction.commandName
);



if(!command)
return;



await command.execute(
interaction
);



return;


}





await interactionHandler(
client,
interaction
);




}catch(err){


console.log("❌ Interaction Error:");

console.log(err);



if(!interaction.replied){


await interaction.reply({

content:"❌ حدث خطأ في البوت.",

ephemeral:true

}).catch(()=>{});


}



}



});








// ======================
// LOGIN
// ======================


if(!config.token){


console.log(
"❌ لم يتم وضع Token في config.js"
);


process.exit();


}



client.login(
config.token
)
.then(()=>{


console.log(
"🔑 Token accepted..."
);


})
.catch(err=>{


console.log(
"❌ Login failed:"
);


console.log(
err.message
);


});
