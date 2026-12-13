const express = require("express");
const bcrypt = require("bcryptjs");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const User = require("../models/User");
const { requireAuth, signToken } = require("../middleware/auth");

const router = express.Router();

router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !email.includes("@") || password.length < 6) {
      return res.status(400).json({
        error: "Valid name, email, and password (min 6 characters) are required.",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    if (isMongoEnabled()) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ error: "Email is already registered." });
      const created = await User.create({ name, email, password: hash, role: "citizen", department: null });
      const safeUser = created.toJSON();
      return res.status(201).json({ token: signToken(safeUser), user: safeUser });
    }

    const db = await getDb();
    const existing = await db.get("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) return res.status(409).json({ error: "Email is already registered." });

    const now = new Date().toISOString();
    const result = await db.run(
      `INSERT INTO users (name, email, password, role, department, createdAt)
       VALUES (?, ?, ?, 'citizen', NULL, ?)`,
      [name, email, hash, now]
    );
    const user = await db.get(
      "SELECT id, name, email, role, department, createdAt FROM users WHERE id = ?",
      [result.lastID]
    );
    return res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    if (isMongoEnabled()) {
      const user = await User.findOne({ email });
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid email or password." });
      }
      const safeUser = user.toJSON();
      return res.json({ token: signToken(safeUser), user: safeUser });
    }

    const db = await getDb();
    const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      createdAt: user.createdAt,
    };
    return res.json({ token: signToken(safeUser), user: safeUser });
  } catch (err) {
    return next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found." });
      return res.json({ user: user.toJSON() });
    }
    const db = await getDb();
    const user = await db.get(
      "SELECT id, name, email, role, department, createdAt FROM users WHERE id = ?",
      [req.user.id]
    );
    if (!user) return res.status(404).json({ error: "User not found." });
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
