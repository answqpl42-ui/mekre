
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  Events,
  Collection,
  ActivityType
} = require("discord.js");

const fs = require("fs");
const path = require("path");

const config = require("./config.json");
const handler = require("./commands-handler");

if (!process.env.DISCORD_TOKEN) {
  throw new Error("DISCORD_TOKEN is missing!");
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds
  ],
  allowedMentions: {
    parse: [],
    repliedUser: false
  }
});

client.commands = new Collection();
client.startedAt = Date.now();

const commands = require("./commands");

for (const command of commands) {
  client.commands.set(command.name, command);
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log("================================");
  console.log("       PROXSY STUDIO");
  console.log("================================");
  console.log(`Bot: ${readyClient.user.tag}`);
  console.log(`ID: ${readyClient.user.id}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
  console.log("Status: ONLINE");
  console.log("================================");

  readyClient.user.setPresence({
    activities: [
      {
        name: "Proxsy Studio | Bot Maker",
        type: ActivityType.Watching
      }
    ],
    status: "online"
  });
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    await handler.execute(interaction, client);
  } catch (error) {
    console.error("Command Error:", error);

    const response = {
      content: "حدث خطأ أثناء تنفيذ الأمر. حاول مرة أخرى.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response).catch(console.error);
    } else {
      await interaction.reply(response).catch(console.error);
    }
  }
});

client.on(Events.Error, (error) => {
  console.error("Discord Client Error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
});

process.on("SIGTERM", () => {
  console.log("Proxsy Studio shutting down...");
  client.destroy();
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
