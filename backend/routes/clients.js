const express = require("express");
const db = require("../db");

const router = express.Router();

// GET /api/clients - list all clients (with optional search)
router.get("/", (req, res) => {
  const { search } = req.query;

  let rows;
  if (search) {
    const term = `%${search}%`;
    rows = db
      .prepare(
        `SELECT * FROM clients
         WHERE company_name LIKE ? OR contact_person LIKE ? OR email LIKE ? OR business_type LIKE ?
         ORDER BY created_at DESC`
      )
      .all(term, term, term, term);
  } else {
    rows = db.prepare("SELECT * FROM clients ORDER BY created_at DESC").all();
  }

  res.json(rows);
});

// GET /api/clients/:id - get a single client
router.get("/:id", (req, res) => {
  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(req.params.id);
  if (!client) return res.status(404).json({ error: "Client not found" });
  res.json(client);
});

// POST /api/clients - create a new client
router.post("/", (req, res) => {
  const { company_name, contact_person, email, phone, business_type, notes } = req.body;

  if (!company_name) {
    return res.status(400).json({ error: "company_name is required" });
  }

  const result = db
    .prepare(
      `INSERT INTO clients (company_name, contact_person, email, phone, business_type, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(company_name, contact_person || null, email || null, phone || null, business_type || null, notes || null);

  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(client);
});

// PUT /api/clients/:id - update a client
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM clients WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Client not found" });

  const { company_name, contact_person, email, phone, business_type, notes } = req.body;

  db.prepare(
    `UPDATE clients
     SET company_name = ?, contact_person = ?, email = ?, phone = ?, business_type = ?, notes = ?
     WHERE id = ?`
  ).run(
    company_name ?? existing.company_name,
    contact_person ?? existing.contact_person,
    email ?? existing.email,
    phone ?? existing.phone,
    business_type ?? existing.business_type,
    notes ?? existing.notes,
    req.params.id
  );

  const client = db.prepare("SELECT * FROM clients WHERE id = ?").get(req.params.id);
  res.json(client);
});

// DELETE /api/clients/:id - delete a client
router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM clients WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Client not found" });
  res.status(204).send();
});

module.exports = router;
