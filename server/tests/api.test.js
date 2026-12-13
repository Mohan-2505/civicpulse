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

test("Full flow: Citizen reports Electricity issue -> only Electricity admin sees & resolves -> Citizen sees Resolved", async () => {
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

  // 2. Save address
  const addrRes = await fetch(`${baseUrl}/api/addresses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${citizenToken}`,
    },
    body: JSON.stringify({
      label: "Home",
      formattedAddress: "MG Road, Bengaluru, Karnataka 560001",
      houseNo: "Flat 101",
      landmark: "Near Metro",
      area: "MG Road",
      pincode: "560001",
      lat: 12.975,
      lng: 77.606,
    }),
  });
  assert.equal(addrRes.status, 201);

  // 3. Submit Electricity complaint with photo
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
  assert.ok(complaint.imageUrl);

  // 4. Water admin login & verify isolation (cannot see Electricity ticket)
  const waterLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "water@admin.com", password: "Admin@123" }),
  });
  const { token: waterToken } = await waterLogin.json();

  const waterList = await fetch(`${baseUrl}/api/complaints/admin/list`, {
    headers: { Authorization: `Bearer ${waterToken}` },
  });
  const waterData = await waterList.json();
  assert.equal(waterData.complaints.length, 0);

  const waterDetail = await fetch(`${baseUrl}/api/complaints/${complaint.id}`, {
    headers: { Authorization: `Bearer ${waterToken}` },
  });
  assert.equal(waterDetail.status, 403);

  // 5. Electricity admin login, sees ticket, and resolves with after photo
  const elecLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "electricity@admin.com", password: "Admin@123" }),
  });
  const { token: elecToken } = await elecLogin.json();

  const elecList = await fetch(`${baseUrl}/api/complaints/admin/list?q=${encodeURIComponent(complaint.ticketId)}`, {
    headers: { Authorization: `Bearer ${elecToken}` },
  });
  const elecData = await elecList.json();
  assert.equal(elecData.complaints.length, 1);

  // Water admin searching for Electricity ticketId still gets 0 results (branch isolation)
  const waterSearch = await fetch(`${baseUrl}/api/complaints/admin/list?q=${encodeURIComponent(complaint.ticketId)}`, {
    headers: { Authorization: `Bearer ${waterToken}` },
  });
  const waterSearchData = await waterSearch.json();
  assert.equal(waterSearchData.complaints.length, 0);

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
  assert.ok(resolvedData.complaint.afterImageUrl);
  assert.ok(resolvedData.complaint.resolvedAt);

  // 6. Citizen sees updated Resolved status
  const myRes = await fetch(`${baseUrl}/api/complaints/${complaint.id}`, {
    headers: { Authorization: `Bearer ${citizenToken}` },
  });
  const myData = await myRes.json();
  assert.equal(myData.complaint.status, "Resolved");
  assert.ok(myData.complaint.remarks.some((r) => r.text.includes("Fuse replaced")));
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
