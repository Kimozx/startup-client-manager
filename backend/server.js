const express = require("express");
const cors = require("cors");

require("./db"); // ensures the database and tables are created

const clientsRouter = require("./routes/clients");
const projectsRouter = require("./routes/projects");
const tasksRouter = require("./routes/tasks");
const leadsRouter = require("./routes/leads");
const dashboardRouter = require("./routes/dashboard");

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

app.use("/api/clients", clientsRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/leads", leadsRouter);
app.use("/api/dashboard", dashboardRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Startup Client Manager API running on http://localhost:${PORT}`);
});
