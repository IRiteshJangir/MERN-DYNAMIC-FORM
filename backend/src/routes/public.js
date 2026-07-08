const express = require("express");
const Form = require("../models/Form");
const Response = require("../models/Response");

const router = express.Router();

router.get("/forms/:id", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.id).lean();
    if (!form || form.status !== "published") {
      return res.status(404).json({ message: "Published form not found" });
    }
    res.json(form);
  } catch (error) {
    next(error);
  }
});

router.post("/forms/:id/responses", async (req, res, next) => {
  try {
    const form = await Form.findById(req.params.id).lean();
    if (!form || form.status !== "published") {
      return res.status(404).json({ message: "Published form not found" });
    }

    const answers = req.body.answers || {};
    const missing = form.fields
      .filter((field) => field.required)
      .filter((field) => {
        const value = answers[field.name];
        return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
      })
      .map((field) => field.label);

    if (missing.length) {
      return res.status(400).json({ message: "Please fill all required fields", missing });
    }

    const response = await Response.create({
      form: form._id,
      answers,
      userAgent: req.get("user-agent") || "",
      ipAddress: req.ip
    });
    res.status(201).json({ message: "Response submitted", responseId: response._id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
