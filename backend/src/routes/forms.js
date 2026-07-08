const express = require("express");
const Form = require("../models/Form");
const Response = require("../models/Response");

const router = express.Router();

function normalizeField(field, index) {
  const label = String(field.label || "Untitled field").trim();
  const fallbackName = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  return {
    ...field,
    label,
    name: String(field.name || fallbackName || `field_${index + 1}`).trim(),
    order: index,
    options: Array.isArray(field.options)
      ? field.options.filter((option) => option.label || option.value).map((option) => ({
          label: String(option.label || option.value).trim(),
          value: String(option.value || option.label).trim()
        }))
      : []
  };
}

router.get("/", async (req, res, next) => {
  try {
    const query = req.query.q ? { $text: { $search: req.query.q } } : {};
    const forms = await Form.find(query).sort({ updatedAt: -1 }).lean();
    const counts = await Response.aggregate([{ $group: { _id: "$form", total: { $sum: 1 } } }]);
    const countMap = new Map(counts.map((item) => [String(item._id), item.total]));
    res.json(forms.map((form) => ({ ...form, responseCount: countMap.get(String(form._id)) || 0 })));
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      fields: Array.isArray(req.body.fields) ? req.body.fields.map(normalizeField) : []
    };
    const form = await Form.create(payload);
    res.status(201).json(form);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.json(form);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      fields: Array.isArray(req.body.fields) ? req.body.fields.map(normalizeField) : []
    };
    const form = await Form.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!form) return res.status(404).json({ message: "Form not found" });
    res.json(form);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/duplicate", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.id).lean();
    if (!form) return res.status(404).json({ message: "Form not found" });
    delete form._id;
    form.title = `${form.title} Copy`;
    form.status = "draft";
    form.fields = form.fields.map((field) => {
      delete field._id;
      return field;
    });
    const duplicate = await Form.create(form);
    res.status(201).json(duplicate);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const form = await Form.findByIdAndDelete(req.params.id);
    if (!form) return res.status(404).json({ message: "Form not found" });
    await Response.deleteMany({ form: req.params.id });
    res.json({ message: "Form and responses deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
