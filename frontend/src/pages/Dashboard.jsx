import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { getDashboardSummary } from "../api";
import StatCard from "../components/StatCard";
import { formatCurrency } from "../utils";

const PROJECT_STATUS_COLORS = {
  New: "#6366f1",
  "In progress": "#f59e0b",
  "Waiting for client": "#ef4444",
  Completed: "#22c55e",
  Cancelled: "#9ca3af",
};

const LEAD_STATUS_COLORS = {
  "New lead": "#6366f1",
  Contacted: "#f59e0b",
  "Meeting scheduled": "#fbbf24",
  "Proposal sent": "#818cf8",
  Won: "#22c55e",
  Lost: "#ef4444",
};

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch(() => setError("Could not load dashboard data."));
  }, []);

  if (error) return <div className="empty-state">{error}</div>;
  if (!summary) return <div className="empty-state">Loading dashboard...</div>;

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="stat-grid">
        <StatCard label="Total Clients" value={summary.totalClients} />
        <StatCard label="Active Projects" value={summary.activeProjects} />
        <StatCard label="Completed Projects" value={summary.completedProjects} />
        <StatCard label="Open Leads" value={summary.openLeads} />
        <StatCard label="Total Estimated Revenue" value={formatCurrency(summary.totalEstimatedRevenue)} />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Projects by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={summary.projectStatusCounts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Projects" radius={[4, 4, 0, 0]}>
                {summary.projectStatusCounts.map((entry) => (
                  <Cell key={entry.status} fill={PROJECT_STATUS_COLORS[entry.status] || "#6366f1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Sales Pipeline</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={summary.leadStatusCounts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Leads" radius={[4, 4, 0, 0]}>
                {summary.leadStatusCounts.map((entry) => (
                  <Cell key={entry.status} fill={LEAD_STATUS_COLORS[entry.status] || "#6366f1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
