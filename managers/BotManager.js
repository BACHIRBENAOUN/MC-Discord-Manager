const createMinecraftBot = require("../bots/createMinecraftBot");
const Storage = require("./StorageManager");

class BotManager {

    constructor() {
        this.bots = new Map();
    }

    start(botData, reconnect = false) {
        console.log(
            reconnect
                ? "🔄 BotManager reconnect()"
                : "🟢 BotManager.start()"
        );

        if (this.bots.has(botData.id)) {
            return false;
        }

        const bot = createMinecraftBot(botData);

        bot.ownerMinecraft =
            botData.settings?.ownerMinecraft || "";

        bot.controlMode =
            botData.settings?.controlMode || "owner";

        bot.botData = botData;

        // حالة الـ reconnect
        bot._reconnectEnabled = true;
        bot._manualStop = false;
        bot._reconnectTimer = null;

        this.bots.set(
            botData.id,
            bot
        );

        console.log(
            reconnect
                ? "🔄 Reconnected bot instance:"
                : "🟢 createMinecraftBot called"
        );

        console.log("BOT ID:", botData.id);

        /*
         * ما نزيدوش activeBot مرة أخرى في reconnect
         */
        if (!reconnect) {
            Storage.addActiveBot({
                host: botData.host,
                port: botData.port,
                name: botData.name
            });
        }

        bot.once("end", (reason) => {

            console.log(
                `🔌 Bot ended: ${botData.name}`
            );

            console.log(
                "END REASON:",
                reason
            );

            /*
             * إذا البوت القديم مازال هو الموجود في Map
             * نحيدوه فقط.
             */
            if (this.bots.get(botData.id) === bot) {
                this.bots.delete(botData.id);
            }

            /*
             * STOP اليدوي ما يديرش reconnect
             */
            if (bot._manualStop) {

                console.log(
                    "🛑 Manual stop - no reconnect"
                );

                Storage.removeActiveBot(
                    botData.host,
                    botData.port,
                    botData.name
                );

                return;
            }

            /*
             * أي disconnect/kick عادي:
             * نحاول نرجعو بعد 10 ثواني.
             */
            if (bot._reconnectEnabled) {

                console.log(
                    "🔄 Reconnect scheduled in 10 seconds..."
                );

                bot._reconnectTimer =
                    setTimeout(() => {

                        /*
                         * ممكن البوت يكون رجع بالفعل
                         */
                        if (this.bots.has(botData.id)) {
                            console.log(
                                "⚠️ Bot already connected."
                            );
                            return;
                        }

                        console.log(
                            `🔄 Reconnecting ${botData.name}...`
                        );

                        const newBot =
                            createMinecraftBot(botData);

                        newBot.ownerMinecraft =
                            botData.settings?.ownerMinecraft || "";

                        newBot.controlMode =
                            botData.settings?.controlMode || "owner";

                        newBot.botData = botData;

                        newBot._reconnectEnabled = true;
                        newBot._manualStop = false;
                        newBot._reconnectTimer = null;

                        /*
                         * نحافظ على AFK
                         */
                        newBot.afkMode =
                            bot.afkMode === true;

                        if (bot.afkPosition) {
                            newBot.afkPosition =
                                bot.afkPosition.clone();
                        }

                        this.bots.set(
                            botData.id,
                            newBot
                        );

                        console.log(
                            "✅ New bot instance stored."
                        );

                        /*
                         * إذا الـ reconnect فشل
                         * end تاع newBot راح يعاود
                         * يطلق نفس منطق reconnect.
                         */
                        newBot.once("end", (newReason) => {

                            console.log(
                                "🔌 Reconnected bot ended:",
                                newReason
                            );

                            if (
                                this.bots.get(botData.id) ===
                                newBot
                            ) {
                                this.bots.delete(
                                    botData.id
                                );
                            }

                            if (
                                newBot._manualStop ||
                                !newBot._reconnectEnabled
                            ) {
                                return;
                            }

                            console.log(
                                "🔄 Reconnect will be retried..."
                            );

                            setTimeout(() => {

                                if (
                                    !this.bots.has(botData.id)
                                ) {
                                    this.start(
                                        botData,
                                        true
                                    );
                                }

                            }, 10000);

                        });

                    }, 10000);
            }

        });

        return true;
    }

    stop(id) {

        console.trace("STOP CALLED");

        const bot =
            this.bots.get(id);

        if (!bot) {

            console.log(
                "البوت غير موجود"
            );

            return false;
        }

        const botData =
            bot.botData;

        /*
         * منع reconnect
         */
        bot._manualStop = true;
        bot._reconnectEnabled = false;

        if (bot._reconnectTimer) {
            clearTimeout(
                bot._reconnectTimer
            );

            bot._reconnectTimer = null;
        }

        try {

            bot.end(
                "Stopped by manager"
            );

        } catch (e) {

            console.log(
                e.message
            );

        }

        this.bots.delete(id);

        if (botData) {

            Storage.removeActiveBot(
                botData.host,
                botData.port,
                botData.name
            );

        }

        return true;
    }

    restart(botData) {

        /*
         * restart يدوي:
         * ما نحبوش الـ end القديم يطلق reconnect.
         */
        const oldBot =
            this.bots.get(botData.id);

        if (oldBot) {

            oldBot._manualStop = true;
            oldBot._reconnectEnabled = false;

            if (oldBot._reconnectTimer) {
                clearTimeout(
                    oldBot._reconnectTimer
                );
            }

            try {
                oldBot.end(
                    "Restart by manager"
                );
            } catch {}

            this.bots.delete(
                botData.id
            );
        }

        setTimeout(() => {

            if (!this.bots.has(botData.id)) {

                this.start(
                    botData
                );

            }

        }, 3500);

        return true;
    }

    get(id) {
        return this.bots.get(id);
    }
}

module.exports = new BotManager();
