require("dotenv").config();
const app = require("./app");
const { getDb } = require("./db");
const { connectMongo, isMongoEnabled } = require("./mongo");
const { markOverdueComplaints, startSlaCron } = require("./services/slaCron");

const PORT = Number(process.env.PORT || 5000);
const HOST = "0.0.0.0";

// Bind the HTTP port immediately so Render never returns 502 Bad Gateway while MongoDB connects
const server = app.listen(PORT, HOST, () => {
  console.log(`CivicPulse server running on http://${HOST}:${PORT}`);
});

server.keepAliveTimeout = 120000;
server.headersTimeout = 120000;

async function initDataLayer() {
  try {
    if (isMongoEnabled()) {
      await connectMongo(process.env.MONGODB_URI);
      console.log("CivicPulse connected to MongoDB Atlas.");
    } else {
      await getDb();
      console.log("CivicPulse connected to SQLite.");
    }
    await markOverdueComplaints();
    startSlaCron();
  } catch (err) {
    console.error("Database initialization error (retrying in 5s):", err.message);
    setTimeout(initDataLayer, 5000);
  }
}

process.on("unhandledRejection", (err) => {
  console.error("Unhandled promise rejection:", err);
});

initDataLayer();
