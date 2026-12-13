const mongoose = require("mongoose");
const SLAConfig = require("./models/SLAConfig");
const { CATEGORY_DEPARTMENT_MAP, DEFAULT_SLA_HOURS } = require("./config/departments");

let connected = false;

async function connectMongo(uri) {
  if (connected) return mongoose.connection;
  await mongoose.connect(uri);
  connected = true;
  for (const [category, hours] of Object.entries(DEFAULT_SLA_HOURS)) {
    await SLAConfig.updateOne(
      { category },
      { $setOnInsert: { category, department: CATEGORY_DEPARTMENT_MAP[category], hours } },
      { upsert: true }
    );
  }
  return mongoose.connection;
}

function isMongoEnabled() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

module.exports = { connectMongo, isMongoEnabled };
