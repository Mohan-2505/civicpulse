require("dotenv").config();
const app = require("./app");
const { getDb } = require("./db");
const { connectMongo, isMongoEnabled } = require("./mongo");
const { markOverdueComplaints, startSlaCron } = require("./services/slaCron");

const PORT = Number(process.env.PORT || 5000);

async function bootstrap() {
  if (isMongoEnabled()) {
    await connectMongo(process.env.MONGODB_URI);
    console.log("CivicPulse connected to MongoDB Atlas.");
  } else {
    await getDb();
    console.log("CivicPulse connected to SQLite (set MONGODB_URI in .env to use MongoDB Atlas).");
  }
  await markOverdueComplaints();
  startSlaCron();
  app.listen(PORT, () => {
    console.log(`CivicPulse server running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start CivicPulse server:", err);
  process.exit(1);
});
