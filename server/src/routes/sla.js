const express = require("express");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const SLAConfig = require("../models/SLAConfig");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const docs = await SLAConfig.find().sort({ category: 1 });
      return res.json({ configs: docs.map((d) => d.toJSON()) });
    }
    const db = await getDb();
    const configs = await db.all("SELECT * FROM sla_configs ORDER BY category ASC");
    return res.json({ configs });
  } catch (err) {
    return next(err);
  }
});

router.put("/:category", requireAuth, requireRole("super_admin"), async (req, res, next) => {
  try {
    const category = decodeURIComponent(req.params.category);
    const hours = Number(req.body.hours);
    if (!Number.isFinite(hours) || hours < 1 || hours > 720) {
      return res.status(400).json({ error: "Hours must be between 1 and 720." });
    }

    if (isMongoEnabled()) {
      const updated = await SLAConfig.findOneAndUpdate(
        { category },
        { $set: { hours: Math.round(hours) } },
        { new: true }
      );
      if (!updated) return res.status(404).json({ error: "Category SLA config not found." });
      return res.json({ config: updated.toJSON() });
    }

    const db = await getDb();
    const existing = await db.get("SELECT * FROM sla_configs WHERE category = ?", [category]);
    if (!existing) return res.status(404).json({ error: "Category SLA config not found." });

    await db.run("UPDATE sla_configs SET hours = ? WHERE category = ?", [Math.round(hours), category]);
    const updated = await db.get("SELECT * FROM sla_configs WHERE category = ?", [category]);
    return res.json({ config: updated });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
