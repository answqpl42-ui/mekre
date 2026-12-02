
const handler = require("./commands-handler");

module.exports = {
  name: "interactionCreate",

  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    try {
      await handler.execute(interaction);
    } catch (error) {
      console.error("Proxsy Error:", error);

      const reply = {
        content: "حدث خطأ أثناء تنفيذ الأمر.",
        ephemeral: true
      };

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(reply);
      } else {
        await interaction.reply(reply);
      }
    }
  }
};
