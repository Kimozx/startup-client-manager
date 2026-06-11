const express = require("express");
const db = require("../db");

const router = express.Router();

const TASK_STATUSES = ["To do", "In progress", "Done"];

const SELECT_BASE = `
  SELECT tasks.*, projects.name AS project_name, clients.company_name AS client_name
  FROM tasks
  JOIN projects ON projects.id = tasks.project_id
  JOIN clients ON clients.id = projects.client_id
`;

// GET /api/tasks - list tasks, with optional search/filter
router.get("/", (req, res) => {
  const { search, status, project_id } = req.query;

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(tasks.title LIKE ? OR projects.name LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }
  if (status) {
    conditions.push("tasks.status = ?");
    params.push(status);
  }
  if (project_id) {
    conditions.push("tasks.project_id = ?");
    params.push(project_id);
  }

  let query = SELECT_BASE;
  if (conditions.length) {
    query += " WHERE " + conditions.join(" AND ");
  }
  query += " ORDER BY tasks.created_at DESC";

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

// GET /api/tasks/meta/options
router.get("/meta/options", (req, res) => {
  res.json({ statuses: TASK_STATUSES });
});

// POST /api/tasks
router.post("/", (req, res) => {
  const { project_id, title, description, status, due_date } = req.body;

  if (!project_id || !title) {
    return res.status(400).json({ error: "project_id and title are required" });
  }
  const finalStatus = status || "To do";
  if (!TASK_STATUSES.includes(finalStatus)) {
    return res.status(400).json({ error: `status must be one of: ${TASK_STATUSES.join(", ")}` });
  }

  const result = db
    .prepare(
      `INSERT INTO tasks (project_id, title, description, status, due_date)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(project_id, title, description || null, finalStatus, due_date || null);

  const task = db.prepare(`${SELECT_BASE} WHERE tasks.id = ?`).get(result.lastInsertRowid);
  res.status(201).json(task);
});

// PUT /api/tasks/:id
router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Task not found" });

  const { title, description, status, due_date, project_id } = req.body;

  if (status && !TASK_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${TASK_STATUSES.join(", ")}` });
  }

  db.prepare(
    `UPDATE tasks
     SET title = ?, description = ?, status = ?, due_date = ?, project_id = ?
     WHERE id = ?`
  ).run(
    title ?? existing.title,
    description ?? existing.description,
    status ?? existing.status,
    due_date ?? existing.due_date,
    project_id ?? existing.project_id,
    req.params.id
  );

  const task = db.prepare(`${SELECT_BASE} WHERE tasks.id = ?`).get(req.params.id);
  res.json(task);
});

// DELETE /api/tasks/:id
router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Task not found" });
  res.status(204).send();
});

module.exports = router;
