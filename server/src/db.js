const path = require("path");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");
const { CATEGORY_DEPARTMENT_MAP, DEFAULT_SLA_HOURS } = require("./config/departments");

let dbInstance = null;

async function getDb(customPath) {
  if (dbInstance && !customPath) return dbInstance;
  const dbPath =
    customPath ||
    process.env.DATABASE_PATH ||
    path.join(__dirname, "..", "civicpulse.db");

  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  await db.exec("PRAGMA foreign_keys = ON;");
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('citizen', 'admin', 'super_admin')),
      department TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sla_configs (
      category TEXT PRIMARY KEY,
      department TEXT NOT NULL,
      hours INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticketId TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      department TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      imageUrl TEXT,
      afterImageUrl TEXT,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      formattedAddress TEXT NOT NULL,
      houseNo TEXT NOT NULL,
      landmark TEXT DEFAULT '',
      area TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      addressLabel TEXT DEFAULT 'Home',
      status TEXT NOT NULL DEFAULT 'Open',
      createdBy INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      deadline TEXT NOT NULL,
      resolvedAt TEXT,
      resolutionMs INTEGER,
      FOREIGN KEY(createdBy) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS remarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaintId INTEGER NOT NULL,
      status TEXT NOT NULL,
      text TEXT NOT NULL,
      authorName TEXT NOT NULL,
      authorRole TEXT NOT NULL,
      afterImageUrl TEXT,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(complaintId) REFERENCES complaints(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS saved_addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      label TEXT NOT NULL DEFAULT 'Home',
      formattedAddress TEXT NOT NULL,
      houseNo TEXT NOT NULL,
      landmark TEXT DEFAULT '',
      area TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS escalations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      escalationId TEXT NOT NULL UNIQUE,
      department TEXT NOT NULL,
      ticketId TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      superAdminReply TEXT DEFAULT '',
      createdBy INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      reviewedAt TEXT,
      FOREIGN KEY(createdBy) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  for (const [category, hours] of Object.entries(DEFAULT_SLA_HOURS)) {
    await db.run(
      `INSERT OR IGNORE INTO sla_configs (category, department, hours) VALUES (?, ?, ?)`,
      [category, CATEGORY_DEPARTMENT_MAP[category], hours]
    );
  }

  if (!customPath) dbInstance = db;
  return db;
}

function resetDbInstance() {
  dbInstance = null;
}

module.exports = { getDb, resetDbInstance };
