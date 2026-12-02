
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "database.json");

const defaultData = {
  users: {},
  developers: [],
  discounts: {},
  subscriptions: {},
  transactions: [],
  bots: {},
  settings: {
    currencyName: "Proxsy Coins",
    prefix: "!"
  }
};

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      saveDatabase(defaultData);
    }

    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  } catch (error) {
    console.error("Database error:", error);
    throw error;
  }
}

function saveDatabase(data) {
  fs.writeFileSync(
    DB_PATH,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

function updateDatabase(callback) {
  const data = loadDatabase();
  callback(data);
  saveDatabase(data);
  return data;
}

module.exports = {
  loadDatabase,
  saveDatabase,
  updateDatabase
};
