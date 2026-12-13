const mongoose = require("mongoose");

const savedAddressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  label: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
  formattedAddress: { type: String, required: true },
  houseNo: { type: String, required: true },
  landmark: { type: String, default: "" },
  area: { type: String, default: "" },
  pincode: { type: String, default: "" },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

savedAddressSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("SavedAddress", savedAddressSchema);
