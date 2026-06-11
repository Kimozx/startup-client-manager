import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { getReports } from "../api";
import StatCard from "../components/StatCard";
import { formatCurrency } from "../utils";

const COLORS = ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#818cf8", "#fbbf24", "#9ca3af"];

export default function Reports() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getReports()
      .then(setData)
      .catch(() => setError("Could not load reports."));
  }, []);

  if (error) return <div className="empty-state">{error}</div>;
  if (!data) return <div className="empty-state">Loading reports...</div>;

  return (
    <div>
      <h1>Reports</h1>

      <div className="stat-grid">
        <StatCard label="Won Deals Value" value={formatCurrency(data.wonValue)} />
        <StatCard label="Lost Deals Value" value={formatCurrency(data.lostValue)} />
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Project Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data.projectStatusCounts}
                dataKey="count"
                nameKey="status"
                outerRadius={90}
                label
              >
                {data.projectStatusCounts.map((entry, index) => (
                  <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Projects by Type</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.projectTypeCounts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="project_type" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Projects" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Estimated Revenue by Project Type</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.revenueByProjectType}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="project_type" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => formatCurrency(v)} width={90} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="total" name="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Sales Pipeline by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data.leadStatusCounts} dataKey="count" nameKey="status" outerRadius={90} label>
                {data.leadStatusCounts.map((entry, index) => (
                  <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Pipeline Value by Status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.leadValueByStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => formatCurrency(v)} width={90} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="total" name="Value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
