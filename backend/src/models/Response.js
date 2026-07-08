const mongoose = require("mongoose");

const responseSchema = new mongoose.Schema(
  {
    form: { type: mongoose.Schema.Types.ObjectId, ref: "Form", required: true },
    answers: { type: Map, of: mongoose.Schema.Types.Mixed, required: true },
    submittedAt: { type: Date, default: Date.now },
    userAgent: { type: String, default: "" },
    ipAddress: { type: String, default: "" }
  },
  { timestamps: true }
);

responseSchema.index({ form: 1, submittedAt: -1 });

module.exports = mongoose.model("Response", responseSchema);
