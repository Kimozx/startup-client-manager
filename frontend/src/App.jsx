import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Projects from "./pages/Projects";
import Tasks from "./pages/Tasks";
import SalesPipeline from "./pages/SalesPipeline";
import Reports from "./pages/Reports";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="page-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/sales-pipeline" element={<SalesPipeline />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
      <footer className="app-footer">
        Startup Client Manager &mdash; built by Karam Khanji
      </footer>
    </div>
  );
}
