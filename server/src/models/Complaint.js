const mongoose = require("mongoose");

const remarkSchema = new mongoose.Schema({
  status: { type: String, required: true },
  text: { type: String, required: true },
  authorName: { type: String, required: true },
  authorRole: { type: String, required: true },
  afterImageUrl: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

const complaintSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  department: { type: String, required: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ["Low", "Medium", "High", "Urgent"], default: "Medium" },
  imageUrl: { type: String, default: null },
  afterImageUrl: { type: String, default: null },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  formattedAddress: { type: String, required: true },
  houseNo: { type: String, required: true },
  landmark: { type: String, default: "" },
  area: { type: String, default: "" },
  pincode: { type: String, default: "" },
  addressLabel: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
  status: {
    type: String,
    enum: ["Open", "In Progress", "Resolved", "Overdue"],
    default: "Open",
    index: true,
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  createdAt: { type: Date, default: Date.now },
  deadline: { type: Date, required: true },
  resolvedAt: { type: Date, default: null },
  resolutionMs: { type: Number, default: null },
  remarks: [remarkSchema],
});

complaintSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Complaint", complaintSchema);
