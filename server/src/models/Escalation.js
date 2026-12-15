const mongoose = require("mongoose");

const escalationSchema = new mongoose.Schema({
  escalationId: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  ticketId: { type: String, default: "" },
  subject: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ["Open", "Reviewed", "Resolved"], default: "Open" },
  superAdminReply: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  createdAt: { type: Date, default: Date.now },
  reviewedAt: { type: Date, default: null },
});

escalationSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Escalation", escalationSchema);
