const express = require("express");
const db = require("../db");

const router = express.Router();

const ACTIVE_PROJECT_STATUSES = ["New", "In progress", "Waiting for client"];
const OPEN_LEAD_STATUSES = ["New lead", "Contacted", "Meeting scheduled", "Proposal sent"];

// GET /api/dashboard/summary - high level stats for the Dashboard page
router.get("/summary", (req, res) => {
  const totalClients = db.prepare("SELECT COUNT(*) AS count FROM clients").get().count;

  const activeProjects = db
    .prepare(`SELECT COUNT(*) AS count FROM projects WHERE status IN (${ACTIVE_PROJECT_STATUSES.map(() => "?").join(",")})`)
    .get(...ACTIVE_PROJECT_STATUSES).count;

  const completedProjects = db
    .prepare("SELECT COUNT(*) AS count FROM projects WHERE status = ?")
    .get("Completed").count;

  const openLeads = db
    .prepare(`SELECT COUNT(*) AS count FROM leads WHERE status IN (${OPEN_LEAD_STATUSES.map(() => "?").join(",")})`)
    .get(...OPEN_LEAD_STATUSES).count;

  const totalEstimatedRevenue = db
    .prepare("SELECT COALESCE(SUM(budget), 0) AS total FROM projects WHERE status != 'Cancelled'")
    .get().total;

  const projectStatusCounts = db
    .prepare("SELECT status, COUNT(*) AS count FROM projects GROUP BY status")
    .all();

  const leadStatusCounts = db
    .prepare("SELECT status, COUNT(*) AS count FROM leads GROUP BY status")
    .all();

  res.json({
    totalClients,
    activeProjects,
    completedProjects,
    openLeads,
    totalEstimatedRevenue,
    projectStatusCounts,
    leadStatusCounts,
  });
});

// GET /api/dashboard/reports - extra breakdowns for the Reports page
router.get("/reports", (req, res) => {
  const projectStatusCounts = db
    .prepare("SELECT status, COUNT(*) AS count FROM projects GROUP BY status")
    .all();

  const projectTypeCounts = db
    .prepare("SELECT project_type, COUNT(*) AS count FROM projects GROUP BY project_type")
    .all();

  const leadStatusCounts = db
    .prepare("SELECT status, COUNT(*) AS count FROM leads GROUP BY status")
    .all();

  const leadValueByStatus = db
    .prepare("SELECT status, COALESCE(SUM(estimated_value), 0) AS total FROM leads GROUP BY status")
    .all();

  const revenueByProjectType = db
    .prepare(
      "SELECT project_type, COALESCE(SUM(budget), 0) AS total FROM projects WHERE status != 'Cancelled' GROUP BY project_type"
    )
    .all();

  const wonValue = db
    .prepare("SELECT COALESCE(SUM(estimated_value), 0) AS total FROM leads WHERE status = 'Won'")
    .get().total;

  const lostValue = db
    .prepare("SELECT COALESCE(SUM(estimated_value), 0) AS total FROM leads WHERE status = 'Lost'")
    .get().total;

  res.json({
    projectStatusCounts,
    projectTypeCounts,
    leadStatusCounts,
    leadValueByStatus,
    revenueByProjectType,
    wonValue,
    lostValue,
  });
});

module.exports = router;
