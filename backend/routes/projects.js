const express = require("express");
const db = require("../db");

const router = express.Router();

const PROJECT_TYPES = ["Website", "Graphic design", "Business model", "Sales presentation", "Marketing material"];
const PROJECT_STATUSES = ["New", "In progress", "Waiting for client", "Completed", "Cancelled"];

const SELECT_BASE = `
  SELECT projects.*, clients.company_name AS client_name
  FROM projects
  JOIN clients ON clients.id = projects.client_id
`;

// GET /api/projects - list projects, with optional search/filter
router.get("/", (req, res) => {
  const { search, status, project_type, client_id } = req.query;

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(projects.name LIKE ? OR clients.company_name LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (status) {
    conditions.push("projects.status = ?");
    params.push(status);
  }
  if (project_type) {
    conditions.push("projects.project_type = ?");
    params.push(project_type);
  }
  if (client_id) {
    conditions.push("projects.client_id = ?");
    params.push(client_id);
  }

  let query = SELECT_BASE;
  if (conditions.length) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY projects.created_at DESC";

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// GET /api/projects/meta - available project types and statuses
router.get("/meta/options", (req, res) => {
  res.json({ types: PROJECT_TYPES, statuses: PROJECT_STATUSES });
});

// GET /api/projects/:id
router.get("/:id", (req, res) => {
  const project = db.prepare(`${SELECT_BASE} WHERE projects.id = ?`).get(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json(project);
});

// POST /api/projects
router.post("/", (req, res) => {
  const { name, client_id, project_type, start_date, deadline, status, budget } = req.body;

  if (!name || !client_id || !project_type) {
    return res.status(400).json({ error: "name, client_id and project_type are required" });
  }
  if (!PROJECT_TYPES.includes(project_type)) {
    return res.status(400).json({ error: `project_type must be one of: ${PROJECT_TYPES.join(", ")}` });
  }
  const finalStatus = status || "New";
  if (!PROJECT_STATUSES.includes(finalStatus)) {
    return res.status(400).json({ error: `status must be one of: ${PROJECT_STATUSES.join(", ")}` });
  }

  const result = db
    .prepare(
      `INSERT INTO projects (name, client_id, project_type, start_date, deadline, status, budget)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(name, client_id, project_type, start_date || null, deadline || null, finalStatus, budget || 0);

  const project = db.prepare(`${SELECT_BASE} WHERE projects.id = ?`).get(result.lastInsertRowid);
  res.status(201).json(project);
});

// PUT /api/projects/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Project not found" });

  const { name, client_id, project_type, start_date, deadline, status, budget } = req.body;

  if (project_type && !PROJECT_TYPES.includes(project_type)) {
    return res.status(400).json({ error: `project_type must be one of: ${PROJECT_TYPES.join(", ")}` });
  }
  if (status && !PROJECT_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${PROJECT_STATUSES.join(", ")}` });
  }

  db.prepare(
    `UPDATE projects
     SET name = ?, client_id = ?, project_type = ?, start_date = ?, deadline = ?, status = ?, budget = ?
     WHERE id = ?`
  ).run(
    name ?? existing.name,
    client_id ?? existing.client_id,
    project_type ?? existing.project_type,
    start_date ?? existing.start_date,
    deadline ?? existing.deadline,
    status ?? existing.status,
    budget ?? existing.budget,
    req.params.id
  );

  const project = db.prepare(`${SELECT_BASE} WHERE projects.id = ?`).get(req.params.id);
  res.json(project);
});

// DELETE /api/projects/:id
router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM projects WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Project not found" });
  res.status(204).send();
});

module.exports = router;
