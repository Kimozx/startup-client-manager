const express = require("express");
const db = require("../db");

const router = express.Router();

const LEAD_STATUSES = ["New lead", "Contacted", "Meeting scheduled", "Proposal sent", "Won", "Lost"];

// GET /api/leads - list leads, with optional search/filter
router.get("/", (req, res) => {
  const { search, status } = req.query;

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(name LIKE ? OR contact_person LIKE ? OR email LIKE ?)");
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }

  let query = "SELECT * FROM leads";
  if (conditions.length) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY created_at DESC";

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// GET /api/leads/meta/options
router.get("/meta/options", (req, res) => {
  res.json({ statuses: LEAD_STATUSES });
});

// POST /api/leads
router.post("/", (req, res) => {
  const { name, contact_person, email, phone, status, estimated_value, notes } = req.body;

  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  const finalStatus = status || "New lead";
  if (!LEAD_STATUSES.includes(finalStatus)) {
    return res.status(400).json({ error: `status must be one of: ${LEAD_STATUSES.join(", ")}` });
  }

  const result = db
    .prepare(
      `INSERT INTO leads (name, contact_person, email, phone, status, estimated_value, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(name, contact_person || null, email || null, phone || null, finalStatus, estimated_value || 0, notes || null);

  const lead = db.prepare("SELECT * FROM leads WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(lead);
});

// PUT /api/leads/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM leads WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Lead not found" });

  const { name, contact_person, email, phone, status, estimated_value, notes } = req.body;

  if (status && !LEAD_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${LEAD_STATUSES.join(", ")}` });
  }

  db.prepare(
    `UPDATE leads
     SET name = ?, contact_person = ?, email = ?, phone = ?, status = ?, estimated_value = ?, notes = ?
     WHERE id = ?`
  ).run(
    name ?? existing.name,
    contact_person ?? existing.contact_person,
    email ?? existing.email,
    phone ?? existing.phone,
    status ?? existing.status,
    estimated_value ?? existing.estimated_value,
    notes ?? existing.notes,
    req.params.id
  );

  const lead = db.prepare("SELECT * FROM leads WHERE id = ?").get(req.params.id);
  res.json(lead);
});

// DELETE /api/leads/:id
router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM leads WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Lead not found" });
  res.status(204).send();
});

module.exports = router;
