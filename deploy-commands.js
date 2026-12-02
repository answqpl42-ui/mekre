
const { REST, Routes } = require("discord.js");
const config = require("./config.json");
const commands = require("./commands");

async function deployCommands() {
  try {
    console.log("Starting Proxsy Studio deployment...");

    const token = process.env.DISCORD_TOKEN;
    const clientId = config.clientId;
    const guildId = config.guildId;

    if (!token || !clientId || !guildId) {
      throw new Error(
        "Missing DISCORD_TOKEN, clientId or guildId!"
      );
    }

    const rest = new REST({ version: "10" })
      .setToken(token);

    await rest.put(
      Routes.applicationGuildCommands(clientId, guildId),
      { body: commands }
    );

    console.log("================================");
    console.log("PROXSY STUDIO");
    console.log("Commands deployed successfully!");
    console.log(`Total commands: ${commands.length}`);
    console.log("================================");

  } catch (error) {
    console.error("Deployment failed:", error);
    process.exitCode = 1;
  }
}

deployCommands();
