const express = require("express");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const Escalation = require("../models/Escalation");
const { DEPARTMENTS } = require("../config/departments");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
const VALID_DEPTS = [...DEPARTMENTS, "General"];

function formatEscId(id, year) {
  return `ESC-${year}-${String(id).padStart(6, "0")}`;
}

// Citizen: Submit a complaint about a department admin's work (goes directly to Super Admin)
router.post("/", requireAuth, requireRole("citizen"), async (req, res, next) => {
  try {
    const department = String(req.body.department || "").trim();
    const ticketId = String(req.body.ticketId || "").trim();
    const subject = String(req.body.subject || "").trim();
    const message = String(req.body.message || "").trim();

    if (!VALID_DEPTS.includes(department)) {
      return res.status(400).json({ error: "Please select a valid department." });
    }
    if (!subject || !message) {
      return res.status(400).json({ error: "Subject and complaint message are required." });
    }

    const now = new Date();

    if (isMongoEnabled()) {
      const count = (await Escalation.countDocuments()) + 1;
      const escalationId = formatEscId(count, now.getFullYear());
      const created = await Escalation.create({
        escalationId,
        department,
        ticketId,
        subject,
        message,
        status: "Open",
        createdBy: req.user.id,
        createdAt: now,
      });
      return res.status(201).json({ escalation: created.toJSON() });
    }

    const db = await getDb();
    const nowIso = now.toISOString();
    const tempId = `TMP-ESC-${Date.now()}`;
    const result = await db.run(
      `INSERT INTO escalations (escalationId, department, ticketId, subject, message, status, createdBy, createdAt)
       VALUES (?, ?, ?, ?, ?, 'Open', ?, ?)`,
      [tempId, department, ticketId, subject, message, req.user.id, nowIso]
    );
    const escalationId = formatEscId(result.lastID, now.getFullYear());
    await db.run("UPDATE escalations SET escalationId = ? WHERE id = ?", [escalationId, result.lastID]);
    const created = await db.get("SELECT * FROM escalations WHERE id = ?", [result.lastID]);
    return res.status(201).json({ escalation: created });
  } catch (err) {
    return next(err);
  }
});

// Citizen: View my submitted escalations & Super Admin replies
router.get("/my", requireAuth, requireRole("citizen"), async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const docs = await Escalation.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
      return res.json({ escalations: docs.map((d) => d.toJSON()) });
    }
    const db = await getDb();
    const rows = await db.all(
      "SELECT * FROM escalations WHERE createdBy = ? ORDER BY id DESC",
      [req.user.id]
    );
    return res.json({ escalations: rows });
  } catch (err) {
    return next(err);
  }
});

// Super Admin ONLY: View all citizen complaints about department admins (normal admins blocked with 403)
router.get("/admin", requireAuth, requireRole("super_admin"), async (_req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const docs = await Escalation.find()
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
      const escalations = docs.map((d) => {
        const obj = d.toJSON();
        obj.citizenName = d.createdBy?.name || "";
        obj.citizenEmail = d.createdBy?.email || "";
        return obj;
      });
      return res.json({ escalations });
    }
    const db = await getDb();
    const rows = await db.all(
      `SELECT e.*, u.name AS citizenName, u.email AS citizenEmail
       FROM escalations e JOIN users u ON u.id = e.createdBy
       ORDER BY e.id DESC`
    );
    return res.json({ escalations: rows });
  } catch (err) {
    return next(err);
  }
});

// Super Admin ONLY: Reply / update status of an escalation
router.patch("/admin/:id", requireAuth, requireRole("super_admin"), async (req, res, next) => {
  try {
    const status = String(req.body.status || "").trim();
    const superAdminReply = String(req.body.superAdminReply || "").trim();
    if (!["Open", "Reviewed", "Resolved"].includes(status)) {
      return res.status(400).json({ error: "Invalid escalation status." });
    }

    const now = new Date();

    if (isMongoEnabled()) {
      const updated = await Escalation.findByIdAndUpdate(
        req.params.id,
        { $set: { status, superAdminReply, reviewedAt: now } },
        { new: true }
      ).populate("createdBy", "name email");
      if (!updated) return res.status(404).json({ error: "Escalation not found." });
      const obj = updated.toJSON();
      obj.citizenName = updated.createdBy?.name || "";
      obj.citizenEmail = updated.createdBy?.email || "";
      return res.json({ escalation: obj });
    }

    const db = await getDb();
    const existing = await db.get("SELECT id FROM escalations WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ error: "Escalation not found." });

    await db.run(
      `UPDATE escalations SET status = ?, superAdminReply = ?, reviewedAt = ? WHERE id = ?`,
      [status, superAdminReply, now.toISOString(), req.params.id]
    );
    const updated = await db.get(
      `SELECT e.*, u.name AS citizenName, u.email AS citizenEmail
       FROM escalations e JOIN users u ON u.id = e.createdBy WHERE e.id = ?`,
      [req.params.id]
    );
    return res.json({ escalation: updated });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
