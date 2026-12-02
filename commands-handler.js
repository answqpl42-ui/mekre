
const { EmbedBuilder } = require("discord.js");
const { loadDatabase, saveDatabase } = require("./database");
const config = require("./config.json");

const developerOnly = (id) =>
  id === config.ownerId || config.developerIds.includes(id);

module.exports = {
  async execute(interaction) {
    const command = interaction.commandName;
    const data = loadDatabase();
    const actor = interaction.user.id;

    if (command === "balance") {
      const user =
        interaction.options.getUser("user") || interaction.user;

      const balance = data.users[user.id]?.coins || 0;

      return interaction.reply({
        content: `رصيد ${user.username}: **${balance} Proxsy Coins**`,
        ephemeral: true
      });
    }

    if (!developerOnly(actor)) {
      return interaction.reply({
        content: "ليس لديك صلاحية استخدام هذا الأمر.",
        ephemeral: true
      });
    }

    if (command === "givecoins" || command === "takecoins") {
      const user = interaction.options.getUser("user");
      const amount = interaction.options.getInteger("amount");

      if (user.bot) {
        return interaction.reply({
          content: "لا يمكن تعديل رصيد البوتات.",
          ephemeral: true
        });
      }

      if (!data.users[user.id]) {
        data.users[user.id] = { coins: 0 };
      }

      const current = data.users[user.id].coins;

      if (command === "takecoins" && current < amount) {
        return interaction.reply({
          content: "رصيد العضو غير كافٍ.",
          ephemeral: true
        });
      }

      data.users[user.id].coins +=
        command === "givecoins" ? amount : -amount;

      data.transactions.push({
        type: command,
        userId: user.id,
        amount,
        actor,
        date: new Date().toISOString()
      });

      saveDatabase(data);

      return interaction.reply({
        content: `تم ${command === "givecoins" ? "إضافة" : "سحب"} ${amount} عملة من ${user.username}.`,
        ephemeral: true
      });
    }

    if (command === "adddiscount") {
      const code = interaction.options
        .getString("code")
        .toUpperCase();

      const percent = interaction.options.getInteger("percent");
      const days = interaction.options.getInteger("days");

      if (data.discounts[code]) {
        return interaction.reply({
          content: "هذا الكود موجود مسبقاً.",
          ephemeral: true
        });
      }

      data.discounts[code] = {
        percent,
        expiresAt: Date.now() + days * 86400000,
        createdBy: actor,
        active: true
      };

      saveDatabase(data);

      return interaction.reply({
        content: `تم إنشاء الكود **${code}** بخصم ${percent}% لمدة ${days} أيام.`,
        ephemeral: true
      });
    }

    if (command === "removediscount") {
      const code = interaction.options
        .getString("code")
        .toUpperCase();

      if (!data.discounts[code]) {
        return interaction.reply({
          content: "كود الخصم غير موجود.",
          ephemeral: true
        });
      }

      delete data.discounts[code];
      saveDatabase(data);

      return interaction.reply({
        content: `تم حذف كود الخصم ${code}.`,
        ephemeral: true
      });
    }

    if (command === "discounts") {
      const entries = Object.entries(data.discounts);

      const description = entries.length
        ? entries.map(([code, d]) =>
            `**${code}** — ${d.percent}% — ${
              d.expiresAt > Date.now() ? "فعال" : "منتهي"
            }`
          ).join("\n")
        : "لا توجد أكواد خصم.";

      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("Proxsy Studio | Discounts")
            .setDescription(description)
            .setColor(0x7137D8)
        ],
        ephemeral: true
      });
    }
  }
};
