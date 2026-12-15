const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const bcrypt = require("bcryptjs");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "civicpulse-test-"));
process.env.DATABASE_PATH = path.join(tmpDir, "test.db");
process.env.JWT_SECRET = "test-secret";

const app = require("../src/app");
const { getDb } = require("../src/db");
const { markOverdueComplaints } = require("../src/services/slaCron");

let server;
let baseUrl;

test.before(async () => {
  const db = await getDb();
  const now = new Date().toISOString();
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const superHash = await bcrypt.hash("Super@123", 10);
  await db.run(
    `INSERT OR IGNORE INTO users (name, email, password, role, department, createdAt)
     VALUES ('Electricity Admin', 'electricity@admin.com', ?, 'admin', 'Electricity', ?)`,
    [adminHash, now]
  );
  await db.run(
    `INSERT OR IGNORE INTO users (name, email, password, role, department, createdAt)
     VALUES ('Water Admin', 'water@admin.com', ?, 'admin', 'Water', ?)`,
    [adminHash, now]
  );
  await db.run(
    `INSERT OR IGNORE INTO users (name, email, password, role, department, createdAt)
     VALUES ('Super Admin', 'super@admin.com', ?, 'super_admin', NULL, ?)`,
    [superHash, now]
  );

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Full flow: Citizen reports Electricity issue with persistent photo -> only Electricity admin sees & resolves -> Escalation goes only to Super Admin", async () => {
  // 1. Register citizen
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Citizen",
      email: "testcitizen@example.com",
      password: "Password123",
    }),
  });
  assert.equal(regRes.status, 201);
  const { token: citizenToken } = await regRes.json();

  // 2. Submit Electricity complaint with photo
  const form = new FormData();
  form.append("category", "Electricity");
  form.append("title", "Transformer sparking");
  form.append("description", "Sparks observed on pole transformer.");
  form.append("priority", "Urgent");
  form.append("lat", "12.975");
  form.append("lng", "77.606");
  form.append("formattedAddress", "MG Road, Bengaluru, Karnataka 560001");
  form.append("houseNo", "Flat 101");
  form.append("landmark", "Near Metro");
  form.append("area", "MG Road");
  form.append("pincode", "560001");
  form.append("addressLabel", "Home");
  const pngBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0XQAAAAASUVORK5CYII=",
    "base64"
  );
  form.append("photo", new Blob([pngBytes], { type: "image/png" }), "spark.png");

  const compRes = await fetch(`${baseUrl}/api/complaints`, {
    method: "POST",
    headers: { Authorization: `Bearer ${citizenToken}` },
    body: form,
  });
  assert.equal(compRes.status, 201);
  const { complaint } = await compRes.json();
  assert.match(complaint.ticketId, /^TKT-\d{4}-\d{6}$/);
  assert.equal(complaint.department, "Electricity");
  assert.ok(complaint.imageUrl.startsWith("data:image/png;base64,"));

  // 3. Water admin login & verify isolation
  const waterLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "water@admin.com", password: "Admin@123" }),
  });
  const { token: waterToken } = await waterLogin.json();

  const waterSearch = await fetch(
    `${baseUrl}/api/complaints/admin/list?q=${encodeURIComponent(complaint.ticketId)}`,
    { headers: { Authorization: `Bearer ${waterToken}` } }
  );
  assert.equal((await waterSearch.json()).complaints.length, 0);

  // 4. Electricity admin login, searches ticketId, resolves with after photo
  const elecLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "electricity@admin.com", password: "Admin@123" }),
  });
  const { token: elecToken } = await elecLogin.json();

  const elecList = await fetch(
    `${baseUrl}/api/complaints/admin/list?q=${encodeURIComponent(complaint.ticketId)}`,
    { headers: { Authorization: `Bearer ${elecToken}` } }
  );
  assert.equal((await elecList.json()).complaints.length, 1);

  const resolveForm = new FormData();
  resolveForm.append("status", "Resolved");
  resolveForm.append("remark", "Fuse replaced and transformer secured.");
  resolveForm.append("afterPhoto", new Blob([pngBytes], { type: "image/png" }), "fixed.png");

  const resolveRes = await fetch(`${baseUrl}/api/complaints/admin/${complaint.id}/status`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${elecToken}` },
    body: resolveForm,
  });
  assert.equal(resolveRes.status, 200);
  const resolvedData = await resolveRes.json();
  assert.equal(resolvedData.complaint.status, "Resolved");
  assert.ok(resolvedData.complaint.afterImageUrl.startsWith("data:image/png;base64,"));

  // 5. Citizen submits escalation about dept admin work -> normal admin gets 403, super_admin sees & replies
  const escRes = await fetch(`${baseUrl}/api/escalations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${citizenToken}`,
    },
    body: JSON.stringify({
      department: "Electricity",
      ticketId: complaint.ticketId,
      subject: "Delayed response",
      message: "Took too long to respond.",
    }),
  });
  assert.equal(escRes.status, 201);
  const { escalation } = await escRes.json();
  assert.match(escalation.escalationId, /^ESC-\d{4}-\d{6}$/);

  const elecEsc = await fetch(`${baseUrl}/api/escalations/admin`, {
    headers: { Authorization: `Bearer ${elecToken}` },
  });
  assert.equal(elecEsc.status, 403);

  const superLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "super@admin.com", password: "Super@123" }),
  });
  const { token: superToken } = await superLogin.json();

  const superEsc = await fetch(`${baseUrl}/api/escalations/admin`, {
    headers: { Authorization: `Bearer ${superToken}` },
  });
  assert.equal(superEsc.status, 200);
  assert.equal((await superEsc.json()).escalations.length, 1);

  const superReply = await fetch(`${baseUrl}/api/escalations/admin/${escalation.id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${superToken}`,
    },
    body: JSON.stringify({ status: "Reviewed", superAdminReply: "Warned electricity team." }),
  });
  assert.equal(superReply.status, 200);
  assert.equal((await superReply.json()).escalation.status, "Reviewed");
});

test("SLA cron marks past-deadline Open complaints as Overdue", async () => {
  const db = await getDb();
  const past = new Date(Date.now() - 3600 * 1000).toISOString();
  await db.run(
    `INSERT INTO complaints (
       ticketId, category, department, title, description, priority,
       lat, lng, formattedAddress, houseNo, status, createdBy, createdAt, deadline
     ) VALUES ('TKT-2026-999999', 'Water', 'Water', 'Old leak', 'Past due', 'High',
       12.97, 77.59, 'Test Addr', '10', 'Open', 1, ?, ?)`,
    [past, past]
  );
  const changed = await markOverdueComplaints(db);
  assert.ok(changed >= 1);
  const row = await db.get("SELECT status FROM complaints WHERE ticketId = 'TKT-2026-999999'");
  assert.equal(row.status, "Overdue");
});
