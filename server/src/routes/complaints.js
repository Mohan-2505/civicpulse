const express = require("express");
const { getDb } = require("../db");
const { isMongoEnabled } = require("../mongo");
const Complaint = require("../models/Complaint");
const SLAConfig = require("../models/SLAConfig");
const {
  CATEGORIES,
  CATEGORY_DEPARTMENT_MAP,
  PRIORITIES,
  STATUSES,
} = require("../config/departments");
const { requireAuth, requireRole } = require("../middleware/auth");
const { upload, fileToDataUrl } = require("../middleware/upload");

const router = express.Router();

function formatTicketId(id, year) {
  return `TKT-${year}-${String(id).padStart(6, "0")}`;
}

async function attachRemarks(db, complaint) {
  if (!complaint) return null;
  const remarks = await db.all(
    "SELECT * FROM remarks WHERE complaintId = ? ORDER BY id ASC",
    [complaint.id]
  );
  return { ...complaint, remarks };
}

function buildStats(rows) {
  const stats = {
    total: rows.length,
    open: 0,
    inProgress: 0,
    resolved: 0,
    overdue: 0,
    avgResolutionHours: 0,
  };
  let resolvedTotalMs = 0;
  let resolvedCount = 0;
  const byDepartment = {};

  for (const r of rows) {
    if (r.status === "Open") stats.open += 1;
    else if (r.status === "In Progress") stats.inProgress += 1;
    else if (r.status === "Resolved") stats.resolved += 1;
    else if (r.status === "Overdue") stats.overdue += 1;

    if (r.status === "Resolved" && typeof r.resolutionMs === "number") {
      resolvedTotalMs += r.resolutionMs;
      resolvedCount += 1;
    }

    if (!byDepartment[r.department]) {
      byDepartment[r.department] = {
        department: r.department,
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
        overdue: 0,
        totalMs: 0,
        resolvedTimed: 0,
      };
    }
    const d = byDepartment[r.department];
    d.total += 1;
    if (r.status === "Open") d.open += 1;
    if (r.status === "In Progress") d.inProgress += 1;
    if (r.status === "Resolved") d.resolved += 1;
    if (r.status === "Overdue") d.overdue += 1;
    if (r.status === "Resolved" && typeof r.resolutionMs === "number") {
      d.totalMs += r.resolutionMs;
      d.resolvedTimed += 1;
    }
  }

  stats.avgResolutionHours =
    resolvedCount > 0 ? Number((resolvedTotalMs / resolvedCount / 3600000).toFixed(2)) : 0;

  const departmentBreakdown = Object.values(byDepartment).map((d) => ({
    department: d.department,
    total: d.total,
    open: d.open,
    inProgress: d.inProgress,
    resolved: d.resolved,
    overdue: d.overdue,
    avgResolutionHours:
      d.resolvedTimed > 0 ? Number((d.totalMs / d.resolvedTimed / 3600000).toFixed(2)) : 0,
  }));

  return { stats, departmentBreakdown };
}

// Citizen: Create a new complaint
router.post("/", requireAuth, upload.single("photo"), async (req, res, next) => {
  try {
    const category = String(req.body.category || "").trim();
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();
    const priority = PRIORITIES.includes(req.body.priority) ? req.body.priority : "Medium";
    const lat = Number(req.body.lat);
    const lng = Number(req.body.lng);
    const formattedAddress = String(req.body.formattedAddress || "").trim();
    const houseNo = String(req.body.houseNo || "").trim();
    const landmark = String(req.body.landmark || "").trim();
    const area = String(req.body.area || "").trim();
    const pincode = String(req.body.pincode || "").trim();
    const addressLabel = ["Home", "Work", "Other"].includes(req.body.addressLabel)
      ? req.body.addressLabel
      : "Home";

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ error: "Invalid complaint category." });
    }
    if (!title || !description) {
      return res.status(400).json({ error: "Title and description are required." });
    }
    if (Number.isNaN(lat) || Number.isNaN(lng) || !formattedAddress || !houseNo) {
      return res.status(400).json({
        error: "Location coordinates, formattedAddress, and houseNo are required.",
      });
    }

    const department = CATEGORY_DEPARTMENT_MAP[category];
    const imageUrl = fileToDataUrl(req.file);
    const createdDate = new Date();

    if (isMongoEnabled()) {
      const slaRow = await SLAConfig.findOne({ category });
      const slaHours = slaRow ? slaRow.hours : 24;
      const deadline = new Date(createdDate.getTime() + slaHours * 3600 * 1000);
      const count = (await Complaint.countDocuments()) + 1;
      const ticketId = formatTicketId(count, createdDate.getFullYear());

      const created = await Complaint.create({
        ticketId,
        category,
        department,
        title,
        description,
        priority,
        imageUrl,
        lat,
        lng,
        formattedAddress,
        houseNo,
        landmark,
        area,
        pincode,
        addressLabel,
        status: "Open",
        createdBy: req.user.id,
        createdAt: createdDate,
        deadline,
        remarks: [
          {
            status: "Open",
            text: `Complaint registered and routed to ${department} department.`,
            authorName: req.user.name,
            authorRole: req.user.role,
            createdAt: createdDate,
          },
        ],
      });
      return res.status(201).json({ complaint: created.toJSON() });
    }

    const db = await getDb();
    const slaRow = await db.get("SELECT hours FROM sla_configs WHERE category = ?", [category]);
    const slaHours = slaRow ? slaRow.hours : 24;
    const createdAt = createdDate.toISOString();
    const deadline = new Date(createdDate.getTime() + slaHours * 3600 * 1000).toISOString();
    const tempTicket = `TMP-${Date.now()}-${Math.round(Math.random() * 10000)}`;

    const result = await db.run(
      `INSERT INTO complaints (
         ticketId, category, department, title, description, priority,
         imageUrl, lat, lng, formattedAddress, houseNo, landmark, area, pincode,
         addressLabel, status, createdBy, createdAt, deadline
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?, ?)`,
      [
        tempTicket,
        category,
        department,
        title,
        description,
        priority,
        imageUrl,
        lat,
        lng,
        formattedAddress,
        houseNo,
        landmark,
        area,
        pincode,
        addressLabel,
        req.user.id,
        createdAt,
        deadline,
      ]
    );

    const ticketId = formatTicketId(result.lastID, createdDate.getFullYear());
    await db.run("UPDATE complaints SET ticketId = ? WHERE id = ?", [ticketId, result.lastID]);
    await db.run(
      `INSERT INTO remarks (complaintId, status, text, authorName, authorRole, createdAt)
       VALUES (?, 'Open', ?, ?, ?, ?)`,
      [
        result.lastID,
        `Complaint registered and routed to ${department} department.`,
        req.user.name,
        req.user.role,
        createdAt,
      ]
    );

    const created = await db.get("SELECT * FROM complaints WHERE id = ?", [result.lastID]);
    return res.status(201).json({ complaint: await attachRemarks(db, created) });
  } catch (err) {
    return next(err);
  }
});

// Citizen: List my complaints
router.get("/my", requireAuth, async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const docs = await Complaint.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
      return res.json({ complaints: docs.map((d) => d.toJSON()) });
    }
    const db = await getDb();
    const rows = await db.all(
      "SELECT * FROM complaints WHERE createdBy = ? ORDER BY id DESC",
      [req.user.id]
    );
    return res.json({ complaints: rows });
  } catch (err) {
    return next(err);
  }
});

// Admin / Super Admin: List department complaints (enforced on backend)
router.get(
  "/admin/list",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res, next) => {
    try {
      const status = String(req.query.status || "").trim();
      const priority = String(req.query.priority || "").trim();
      const deptParam = String(req.query.department || "").trim();
      const q = String(req.query.q || "").trim();

      if (isMongoEnabled()) {
        const filter = {};
        if (req.user.role === "admin") filter.department = req.user.department;
        else if (deptParam) filter.department = deptParam;
        if (status && STATUSES.includes(status)) filter.status = status;
        if (priority && PRIORITIES.includes(priority)) filter.priority = priority;
        if (q) {
          const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          filter.$or = [
            { ticketId: { $regex: escaped, $options: "i" } },
            { title: { $regex: escaped, $options: "i" } },
          ];
        }

        const docs = await Complaint.find(filter)
          .populate("createdBy", "name email")
          .sort({ createdAt: -1 });
        const complaints = docs.map((d) => {
          const obj = d.toJSON();
          obj.citizenName = d.createdBy?.name || "";
          obj.citizenEmail = d.createdBy?.email || "";
          return obj;
        });
        return res.json({ complaints });
      }

      const db = await getDb();
      let sql = `SELECT c.*, u.name AS citizenName, u.email AS citizenEmail
                 FROM complaints c JOIN users u ON u.id = c.createdBy WHERE 1=1`;
      const params = [];

      if (req.user.role === "admin") {
        sql += " AND c.department = ?";
        params.push(req.user.department);
      } else if (deptParam) {
        sql += " AND c.department = ?";
        params.push(deptParam);
      }
      if (status && STATUSES.includes(status)) {
        sql += " AND c.status = ?";
        params.push(status);
      }
      if (priority && PRIORITIES.includes(priority)) {
        sql += " AND c.priority = ?";
        params.push(priority);
      }
      if (q) {
        sql += " AND (UPPER(c.ticketId) LIKE UPPER(?) OR UPPER(c.title) LIKE UPPER(?))";
        params.push(`%${q}%`, `%${q}%`);
      }

      sql += " ORDER BY c.id DESC";
      const rows = await db.all(sql, params);
      if (req.user.role === "super_admin") {
        const enriched = await Promise.all(rows.map((r) => attachRemarks(db, r)));
        return res.json({ complaints: enriched });
      }
      return res.json({ complaints: rows });
    } catch (err) {
      return next(err);
    }
  }
);

// Admin / Super Admin: Dashboard stats
router.get(
  "/admin/stats",
  requireAuth,
  requireRole("admin", "super_admin"),
  async (req, res, next) => {
    try {
      const isSuper = req.user.role === "super_admin";
      if (isMongoEnabled()) {
        const filter = isSuper ? {} : { department: req.user.department };
        const rows = await Complaint.find(filter, "status department resolutionMs").lean();
        return res.json(buildStats(rows));
      }

      const db = await getDb();
      const whereClause = isSuper ? "" : "WHERE department = ?";
      const params = isSuper ? [] : [req.user.department];
      const rows = await db.all(`SELECT status, department, resolutionMs FROM complaints ${whereClause}`, params);
      return res.json(buildStats(rows));
    } catch (err) {
      return next(err);
    }
  }
);

// Admin / Super Admin: Update complaint status
router.patch(
  "/admin/:id/status",
  requireAuth,
  requireRole("admin", "super_admin"),
  upload.single("afterPhoto"),
  async (req, res, next) => {
    try {
      const nextStatus = String(req.body.status || "").trim();
      const remarkText = String(req.body.remark || "").trim();
      if (!["Open", "In Progress", "Resolved"].includes(nextStatus)) {
        return res.status(400).json({ error: "Invalid target status." });
      }

      const now = new Date();
      const uploadedAfterUrl = fileToDataUrl(req.file);

      if (isMongoEnabled()) {
        const complaint = await Complaint.findById(req.params.id);
        if (!complaint) return res.status(404).json({ error: "Complaint not found." });
        if (req.user.role === "admin" && complaint.department !== req.user.department) {
          return res.status(403).json({
            error: "Forbidden: you can only manage complaints for your own department.",
          });
        }

        complaint.status = nextStatus;
        if (uploadedAfterUrl) complaint.afterImageUrl = uploadedAfterUrl;
        if (nextStatus === "Resolved") {
          complaint.resolvedAt = now;
          complaint.resolutionMs = Math.max(0, now.getTime() - new Date(complaint.createdAt).getTime());
        }
        complaint.remarks.push({
          status: nextStatus,
          text: remarkText || `Status updated to ${nextStatus}.`,
          authorName: req.user.name,
          authorRole: req.user.role,
          afterImageUrl: uploadedAfterUrl,
          createdAt: now,
        });
        await complaint.save();
        return res.json({ complaint: complaint.toJSON() });
      }

      const db = await getDb();
      const complaint = await db.get("SELECT * FROM complaints WHERE id = ?", [req.params.id]);
      if (!complaint) return res.status(404).json({ error: "Complaint not found." });
      if (req.user.role === "admin" && complaint.department !== req.user.department) {
        return res.status(403).json({
          error: "Forbidden: you can only manage complaints for your own department.",
        });
      }

      const nowIso = now.toISOString();
      const afterImageUrl = uploadedAfterUrl || complaint.afterImageUrl;
      let resolvedAt = complaint.resolvedAt;
      let resolutionMs = complaint.resolutionMs;
      if (nextStatus === "Resolved") {
        resolvedAt = nowIso;
        resolutionMs = Math.max(0, now.getTime() - new Date(complaint.createdAt).getTime());
      }

      await db.run(
        `UPDATE complaints SET status = ?, afterImageUrl = ?, resolvedAt = ?, resolutionMs = ? WHERE id = ?`,
        [nextStatus, afterImageUrl, resolvedAt, resolutionMs, complaint.id]
      );
      await db.run(
        `INSERT INTO remarks (complaintId, status, text, authorName, authorRole, afterImageUrl, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          complaint.id,
          nextStatus,
          remarkText || `Status updated to ${nextStatus}.`,
          req.user.name,
          req.user.role,
          uploadedAfterUrl,
          nowIso,
        ]
      );

      const updated = await db.get("SELECT * FROM complaints WHERE id = ?", [complaint.id]);
      return res.json({ complaint: await attachRemarks(db, updated) });
    } catch (err) {
      return next(err);
    }
  }
);

// Detail view
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    if (isMongoEnabled()) {
      const doc = await Complaint.findById(req.params.id).populate("createdBy", "name email");
      if (!doc) return res.status(404).json({ error: "Complaint not found." });
      const ownerId = String(doc.createdBy?._id || doc.createdBy);
      if (req.user.role === "citizen" && ownerId !== String(req.user.id)) {
        return res.status(403).json({ error: "Forbidden." });
      }
      if (req.user.role === "admin" && doc.department !== req.user.department) {
        return res.status(403).json({ error: "Forbidden: belongs to another department." });
      }
      const obj = doc.toJSON();
      obj.citizenName = doc.createdBy?.name || "";
      obj.citizenEmail = doc.createdBy?.email || "";
      return res.json({ complaint: obj });
    }

    const db = await getDb();
    const complaint = await db.get(
      `SELECT c.*, u.name AS citizenName, u.email AS citizenEmail
       FROM complaints c JOIN users u ON u.id = c.createdBy WHERE c.id = ?`,
      [req.params.id]
    );
    if (!complaint) return res.status(404).json({ error: "Complaint not found." });

    if (req.user.role === "citizen" && complaint.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Forbidden." });
    }
    if (req.user.role === "admin" && complaint.department !== req.user.department) {
      return res.status(403).json({ error: "Forbidden: belongs to another department." });
    }

    return res.json({ complaint: await attachRemarks(db, complaint) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
