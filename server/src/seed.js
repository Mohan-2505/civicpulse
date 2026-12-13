require("dotenv").config();
const bcrypt = require("bcryptjs");
const { getDb } = require("./db");
const { connectMongo, isMongoEnabled } = require("./mongo");
const User = require("./models/User");
const Complaint = require("./models/Complaint");
const SavedAddress = require("./models/SavedAddress");

async function seed() {
  const now = new Date();
  const nowIso = now.toISOString();
  const adminPass = await bcrypt.hash("Admin@123", 10);
  const superPass = await bcrypt.hash("Super@123", 10);
  const citizenPass = await bcrypt.hash("Citizen@123", 10);

  const users = [
    { name: "Electricity Dept Admin", email: "electricity@admin.com", password: adminPass, role: "admin", department: "Electricity" },
    { name: "Water Dept Admin", email: "water@admin.com", password: adminPass, role: "admin", department: "Water" },
    { name: "Road Dept Admin", email: "road@admin.com", password: adminPass, role: "admin", department: "Road" },
    { name: "Sanitation Dept Admin", email: "sanitation@admin.com", password: adminPass, role: "admin", department: "Garbage/Sanitation" },
    { name: "Streetlight Dept Admin", email: "streetlight@admin.com", password: adminPass, role: "admin", department: "Streetlight" },
    { name: "CivicPulse Super Admin", email: "super@admin.com", password: superPass, role: "super_admin", department: null },
    { name: "Mohan Kumar", email: "citizen@civicpulse.in", password: citizenPass, role: "citizen", department: null },
    { name: "Ananya Rao", email: "ananya@civicpulse.in", password: citizenPass, role: "citizen", department: null },
  ];

  if (isMongoEnabled()) {
    await connectMongo(process.env.MONGODB_URI);
    for (const u of users) {
      await User.updateOne({ email: u.email }, { $setOnInsert: u }, { upsert: true });
    }
    const citizen = await User.findOne({ email: "citizen@civicpulse.in" });
    const addrCount = await SavedAddress.countDocuments({ userId: citizen._id });
    if (addrCount === 0) {
      await SavedAddress.create({
        userId: citizen._id,
        label: "Home",
        formattedAddress: "Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038",
        houseNo: "Flat 304, Lotus Residency",
        landmark: "Near Metro Station",
        area: "Indiranagar",
        pincode: "560038",
        lat: 12.9716,
        lng: 77.5946,
      });
    }
    const compCount = await Complaint.countDocuments();
    if (compCount === 0) {
      await Complaint.create([
        {
          ticketId: "TKT-2026-000001",
          category: "Water",
          department: "Water",
          title: "Main pipeline leakage near 12th Main",
          description: "Continuous clean water leakage flooding the sidewalk since morning.",
          priority: "High",
          lat: 12.9716,
          lng: 77.5946,
          formattedAddress: "12th Main Road, Indiranagar, Bengaluru, Karnataka 560038",
          houseNo: "42, Ground Floor",
          landmark: "Opp. Park Gate",
          area: "Indiranagar",
          pincode: "560038",
          addressLabel: "Home",
          status: "In Progress",
          createdBy: citizen._id,
          createdAt: now,
          deadline: new Date(now.getTime() + 36 * 3600 * 1000),
          remarks: [{ status: "In Progress", text: "Initial ticket created (Water).", authorName: citizen.name, authorRole: "citizen", createdAt: now }],
        },
        {
          ticketId: "TKT-2026-000002",
          category: "Road",
          department: "Road",
          title: "Deep pothole on 80 Feet Road",
          description: "Large pothole causing two-wheeler skids near the junction.",
          priority: "Urgent",
          lat: 12.9752,
          lng: 77.6412,
          formattedAddress: "80 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
          houseNo: "Near Shop 14",
          landmark: "Signal Junction",
          area: "Indiranagar",
          pincode: "560038",
          addressLabel: "Work",
          status: "Overdue",
          createdBy: citizen._id,
          createdAt: now,
          deadline: new Date(now.getTime() - 4 * 3600 * 1000),
          remarks: [{ status: "Overdue", text: "Initial ticket created (Road).", authorName: citizen.name, authorRole: "citizen", createdAt: now }],
        },
      ]);
    }
    console.log("CivicPulse MongoDB seeded successfully.");
    return;
  }

  const db = await getDb();
  for (const u of users) {
    await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, department, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [u.name, u.email, u.password, u.role, u.department, nowIso]
    );
  }
  const citizen = await db.get("SELECT id, name FROM users WHERE email = ?", ["citizen@civicpulse.in"]);
  const existingAddr = await db.get("SELECT id FROM saved_addresses WHERE userId = ?", [citizen.id]);
  if (!existingAddr) {
    await db.run(
      `INSERT INTO saved_addresses (userId, label, formattedAddress, houseNo, landmark, area, pincode, lat, lng, createdAt)
       VALUES (?, 'Home', 'Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038', 'Flat 304, Lotus Residency', 'Near Metro Station', 'Indiranagar', '560038', 12.9716, 77.5946, ?)`,
      [citizen.id, nowIso]
    );
  }
  console.log("CivicPulse SQLite database seeded successfully.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
