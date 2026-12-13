const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const User = require("../models/User");
const { requireAuth, signToken } = require("../middleware/auth");

const router = express.Router();

router.get("/google-config", (_req, res) => {
  res.json({ clientId: process.env.GOOGLE_CLIENT_ID || "" });
});

router.post("/google", async (req, res, next) => {
  try {
    const idToken = String(req.body.idToken || "").trim();
    if (!idToken) {
      return res.status(400).json({ error: "Google idToken is required." });
    }

    const expectedClientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
    );
    if (!verifyRes.ok) {
      return res.status(401).json({ error: "Invalid Google token." });
    }
    const payload = await verifyRes.json();
    if (expectedClientId && payload.aud !== expectedClientId) {
      return res.status(401).json({ error: "Google token audience mismatch." });
    }
    if (!payload.email || payload.email_verified === "false") {
      return res.status(401).json({ error: "Verified Google email is required." });
    }

    const email = String(payload.email).trim().toLowerCase();
    const name = String(payload.name || email.split("@")[0]).trim();
    const randomPass = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);

    if (isMongoEnabled()) {
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          name,
          email,
          password: randomPass,
          role: "citizen",
          department: null,
        });
      }
      if (user.role !== "citizen") {
        return res.status(403).json({
          error: "Google Sign-In is only available for citizen accounts.",
        });
      }
      const safeUser = user.toJSON();
      return res.json({ token: signToken(safeUser), user: safeUser });
    }

    const db = await getDb();
    let user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      const now = new Date().toISOString();
      const result = await db.run(
        `INSERT INTO users (name, email, password, role, department, createdAt)
         VALUES (?, ?, ?, 'citizen', NULL, ?)`,
        [name, email, randomPass, now]
      );
      user = await db.get("SELECT * FROM users WHERE id = ?", [result.lastID]);
    }
    if (user.role !== "citizen") {
      return res.status(403).json({
        error: "Google Sign-In is only available for citizen accounts.",
      });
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
