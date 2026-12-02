
const { REST, Routes } = require("discord.js");
const config = require("./config.json");
const commands = require("./commands");

async function deployCommands() {
  try {
    console.log("Starting Proxsy Studio deployment...");

    if (!config.token || !config.clientId || !config.guildId) {
      throw new Error("Missing bot configuration!");
    }

    const rest = new REST({ version: "10" })
      .setToken(config.token);

    await rest.put(
      Routes.applicationGuildCommands(
        config.clientId,
        config.guildId
      ),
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
