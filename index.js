
const {
  Client,
  GatewayIntentBits,
  Collection,
  Events,
  ActivityType,
  EmbedBuilder
} = require("discord.js");

const fs = require("fs");
const path = require("path");
const config = require("./config.json");
const database = require("./database");
const handler = require("./commands-handler");

const START_TIME = Date.now();

function validateConfig() {
  const required = ["token", "clientId", "guildId", "ownerId"];

  for (const key of required) {
    if (!config[key] || config[key].startsWith("PUT_")) {
      throw new Error(`Missing config value: ${key}`);
    }
  }

  if (!Array.isArray(config.developerIds)) {
    throw new Error("developerIds must be an array");
  }
}

validateConfig();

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
client.config = config;
client.database = database;

const commands = require("./commands");

for (const command of commands) {
  client.commands.set(command.name, command);
}

client.once(Events.ClientReady, async (readyClient) => {
  console.log("");
  console.log("╔══════════════════════════════╗");
  console.log("║       PROXSY STUDIO          ║");
  console.log("║       SYSTEM ONLINE          ║");
  console.log("╚══════════════════════════════╝");
  console.log(`Bot: ${readyClient.user.tag}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
  console.log(`Commands: ${client.commands.size}`);
  console.log(`Owner: ${config.ownerId}`);
  console.log(`Timezone: ${config.timezone}`);
  console.log(`Startup: ${new Date().toISOString()}`);

  readyClient.user.setPresence({
    activities: [{
      name: "Proxsy Studio | Bot Maker",
      type: ActivityType.Watching
    }],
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
      content: "حدث خطأ أثناء تنفيذ الأمر.",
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
  console.error("Discord Error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Critical Error:", error);
  process.exit(1);
});

process.on("SIGTERM", () => {
  console.log("Proxsy Studio shutting down...");
  client.destroy();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("Proxsy Studio stopped.");
  client.destroy();
  process.exit(0);
});

async function start() {
  try {
    database.loadDatabase();

    console.log("Database loaded successfully.");

    await client.login(config.token);
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
