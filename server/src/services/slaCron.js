const cron = require("node-cron");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const Complaint = require("../models/Complaint");

async function markOverdueComplaints(customDb) {
  if (isMongoEnabled() && !customDb) {
    const res = await Complaint.updateMany(
      { status: { $in: ["Open", "In Progress"] }, deadline: { $lt: new Date() } },
      { $set: { status: "Overdue" } }
    );
    return res.modifiedCount || 0;
  }

  const db = customDb || (await getDb());
  const nowIso = new Date().toISOString();
  const result = await db.run(
    `UPDATE complaints
     SET status = 'Overdue'
     WHERE status IN ('Open', 'In Progress')
       AND deadline < ?`,
    [nowIso]
  );
  return result.changes || 0;
}

function startSlaCron() {
  return cron.schedule("*/15 * * * *", async () => {
    try {
      const updated = await markOverdueComplaints();
      if (updated > 0) {
        console.log(`[CivicPulse SLA Cron] Marked ${updated} complaint(s) as Overdue.`);
      }
    } catch (err) {
      console.error("[CivicPulse SLA Cron] Error:", err.message);
    }
  });
}

module.exports = { markOverdueComplaints, startSlaCron };
