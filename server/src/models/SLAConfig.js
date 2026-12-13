const mongoose = require("mongoose");

const slaConfigSchema = new mongoose.Schema({
  category: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  hours: { type: Number, required: true },
});

slaConfigSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("SLAConfig", slaConfigSchema);
