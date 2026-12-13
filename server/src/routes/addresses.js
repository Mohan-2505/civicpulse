const express = require("express");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const SavedAddress = require("../models/SavedAddress");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const VALID_LABELS = ["Home", "Work", "Other"];

router.get("/", requireAuth, async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const docs = await SavedAddress.find({ userId: req.user.id }).sort({ createdAt: -1 });
      return res.json({ addresses: docs.map((d) => d.toJSON()) });
    }
    const db = await getDb();
    const addresses = await db.all(
      "SELECT * FROM saved_addresses WHERE userId = ? ORDER BY id DESC",
      [req.user.id]
    );
    return res.json({ addresses });
  } catch (err) {
    return next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const label = VALID_LABELS.includes(req.body.label) ? req.body.label : "Home";
    const formattedAddress = String(req.body.formattedAddress || "").trim();
    const houseNo = String(req.body.houseNo || "").trim();
    const landmark = String(req.body.landmark || "").trim();
    const area = String(req.body.area || "").trim();
    const pincode = String(req.body.pincode || "").trim();
    const lat = Number(req.body.lat);
    const lng = Number(req.body.lng);

    if (!formattedAddress || !houseNo || Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({
        error: "formattedAddress, houseNo, lat, and lng are required.",
      });
    }

    if (isMongoEnabled()) {
      const created = await SavedAddress.create({
        userId: req.user.id,
        label,
        formattedAddress,
        houseNo,
        landmark,
        area,
        pincode,
        lat,
        lng,
      });
      return res.status(201).json({ address: created.toJSON() });
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const result = await db.run(
      `INSERT INTO saved_addresses
         (userId, label, formattedAddress, houseNo, landmark, area, pincode, lat, lng, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, label, formattedAddress, houseNo, landmark, area, pincode, lat, lng, now]
    );
    const created = await db.get("SELECT * FROM saved_addresses WHERE id = ?", [result.lastID]);
    return res.status(201).json({ address: created });
  } catch (err) {
    return next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const deleted = await SavedAddress.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
      if (!deleted) return res.status(404).json({ error: "Saved address not found." });
      return res.json({ message: "Address deleted." });
    }
    const db = await getDb();
    const result = await db.run(
      "DELETE FROM saved_addresses WHERE id = ? AND userId = ?",
      [req.params.id, req.user.id]
    );
    if (!result.changes) return res.status(404).json({ error: "Saved address not found." });
    return res.json({ message: "Address deleted." });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
