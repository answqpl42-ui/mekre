
const {
  Client,
  GatewayIntentBits,
  Collection,
  Events,
  ActivityType,
  EmbedBuilder
} = require("discord.js");

const config = require("./config.json");
const database = require("./database");
const handler = require("./commands-handler");
const commands = require("./commands");

const START_TIME = Date.now();

// ================================
// PROXSY STUDIO CONFIGURATION
// ================================

function validateConfig() {
  const required = [
    "token",
    "clientId",
    "guildId",
    "ownerId"
  ];

  for (const key of required) {
    if (
      typeof config[key] !== "string" ||
      !config[key].trim() ||
      config[key].startsWith("PUT_")
    ) {
      throw new Error(`Configuration error: ${key}`);
    }
  }

  if (!Array.isArray(config.developerIds)) {
    throw new Error("developerIds must be an array.");
  }
}

validateConfig();

// ================================
// DISCORD CLIENT
// ================================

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

// Register commands
for (const command of commands) {
  client.commands.set(command.name, command);
}

// ================================
// READY EVENT
// ================================

client.once(Events.ClientReady, (readyClient) => {
  console.log("");
  console.log("==================================");
  console.log("       PROXSY STUDIO");
  console.log("       SYSTEM ONLINE");
  console.log("==================================");

  console.log(`Bot: ${readyClient.user.tag}`);
  console.log(`Bot ID: ${readyClient.user.id}`);
  console.log(`Servers: ${readyClient.guilds.cache.size}`);
  console.log(`Commands: ${client.commands.size}`);
  console.log(`Owner: ${config.ownerId}`);
  console.log(`Timezone: ${config.timezone || "Asia/Riyadh"}`);
  console.log(`Uptime: ${Date.now() - START_TIME}ms`);

  readyClient.user.setPresence({
    activities: [{
      name: "Proxsy Studio | Bot Maker",
      type: ActivityType.Watching
    }],
    status: "online"
  });

  console.log("==================================");
});

// ================================
// INTERACTION HANDLER
// ================================

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    await handler.execute(interaction, client);
  } catch (error) {
    console.error("Command Error:", error);

    const response = {
      content: "حدث خطأ أثناء تنفيذ الأمر. يرجى المحاولة لاحقاً.",
      ephemeral: true
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response).catch(() => {});
    } else {
      await interaction.reply(response).catch(() => {});
    }
  }
});

// ================================
// ERROR HANDLING
// ================================

client.on(Events.Error, (error) => {
  console.error("Discord Client Error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
});

process.on("uncaughtException", (error) => {
  console.error("Critical Error:", error);
  process.exit(1);
});

// ================================
// DATABASE & STARTUP
// ================================

async function start() {
  try {
    console.log("Starting Proxsy Studio...");

    database.loadDatabase();

    console.log("Database loaded successfully.");

    await client.login(config.token);

  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

// ================================
// SHUTDOWN
// ================================

async function shutdown() {
  console.log("Proxsy Studio shutting down...");

  client.destroy();
  process.exit(0);
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);

// START SYSTEM
start();
