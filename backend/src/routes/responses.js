const express = require("express");
const Form = require("../models/Form");
const Response = require("../models/Response");

const router = express.Router();

function csvEscape(value) {
  if (value === undefined || value === null) return "";
  const text = Array.isArray(value) ? value.join("; ") : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

router.get("/forms/:formId", async (req, res, next) => {
  try {
    const responses = await Response.find({ form: req.params.formId }).sort({ submittedAt: -1 }).lean();
    res.json(responses);
  } catch (error) {
    next(error);
  }
});

router.get("/forms/:formId/summary", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.formId).lean();
    if (!form) return res.status(404).json({ message: "Form not found" });
    const responses = await Response.find({ form: req.params.formId }).lean();
    const summary = form.fields.map((field) => {
      const values = responses.map((response) => response.answers[field.name]).filter((value) => value !== undefined && value !== "");
      const optionCounts = {};
      values.flat().forEach((value) => {
        optionCounts[value] = (optionCounts[value] || 0) + 1;
      });
      return {
        name: field.name,
        label: field.label,
        type: field.type,
        answered: values.length,
        optionCounts
      };
    });
    res.json({ totalResponses: responses.length, summary });
  } catch (error) {
    next(error);
  }
});

router.get("/forms/:formId/download", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.formId).lean();
    if (!form) return res.status(404).json({ message: "Form not found" });
    const responses = await Response.find({ form: req.params.formId }).sort({ submittedAt: -1 }).lean();
    const headers = ["Submitted At", ...form.fields.map((field) => field.label)];
    const rows = responses.map((response) => [
      response.submittedAt.toISOString(),
      ...form.fields.map((field) => response.answers[field.name])
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${form.title.replace(/[^a-z0-9]/gi, "_")}_responses.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
