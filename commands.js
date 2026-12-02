
const { SlashCommandBuilder } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("givecoins")
    .setDescription("إعطاء عملات لعضو")
    .addUserOption(o =>
      o.setName("user").setDescription("العضو").setRequired(true))
    .addIntegerOption(o =>
      o.setName("amount").setDescription("الكمية").setMin(1).setRequired(true)),

  new SlashCommandBuilder()
    .setName("takecoins")
    .setDescription("سحب عملات من عضو")
    .addUserOption(o =>
      o.setName("user").setDescription("العضو").setRequired(true))
    .addIntegerOption(o =>
      o.setName("amount").setDescription("الكمية").setMin(1).setRequired(true)),

  new SlashCommandBuilder()
    .setName("balance")
    .setDescription("عرض رصيد العملات")
    .addUserOption(o =>
      o.setName("user").setDescription("العضو").setRequired(false)),

  new SlashCommandBuilder()
    .setName("buycoins")
    .setDescription("شراء كوينز Proxsy Studio")
    .addIntegerOption(o =>
      o.setName("amount")
        .setDescription("كمية الكوينز المطلوبة")
        .setMin(10)
        .setMax(5000)
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName("adddiscount")
    .setDescription("إنشاء كود خصم")
    .addStringOption(o =>
      o.setName("code").setDescription("اسم الكود").setRequired(true))
    .addIntegerOption(o =>
      o.setName("percent").setDescription("نسبة الخصم").setMin(1).setMax(100).setRequired(true))
    .addIntegerOption(o =>
      o.setName("days").setDescription("مدة الصلاحية بالأيام").setMin(1).setRequired(true)),

  new SlashCommandBuilder()
    .setName("removediscount")
    .setDescription("حذف كود خصم")
    .addStringOption(o =>
      o.setName("code").setDescription("اسم الكود").setRequired(true)),

  new SlashCommandBuilder()
    .setName("discounts")
    .setDescription("عرض أكواد الخصم")
];

module.exports = commands.map(command => command.toJSON());
