const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const fieldSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["text", "textarea", "number", "email", "date", "select", "checkbox", "radio", "rating"],
      required: true
    },
    placeholder: { type: String, default: "" },
    helpText: { type: String, default: "" },
    required: { type: Boolean, default: false },
    options: { type: [optionSchema], default: [] },
    width: { type: String, enum: ["full", "half"], default: "full" },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const formSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    fields: { type: [fieldSchema], default: [] },
    theme: {
      primaryColor: { type: String, default: "#2563eb" },
      backgroundColor: { type: String, default: "#f8fafc" },
      fontFamily: { type: String, default: "Inter" },
      alignment: { type: String, enum: ["left", "center"], default: "left" },
      radius: { type: String, enum: ["soft", "square"], default: "soft" },
      buttonText: { type: String, default: "Submit response" }
    }
  },
  { timestamps: true }
);

formSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Form", formSchema);
