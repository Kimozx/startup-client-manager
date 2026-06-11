import { useEffect, useState } from "react";
import { getProjects, getProjectOptions, createProject, updateProject, deleteProject, getClients } from "../api";
import Modal from "../components/Modal";
import { badgeClass, formatCurrency } from "../utils";

const EMPTY_FORM = {
  name: "",
  client_id: "",
  project_type: "",
  start_date: "",
  deadline: "",
  status: "New",
  budget: "",
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [options, setOptions] = useState({ types: [], statuses: [] });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function load(params = {}) {
    getProjects(params)
      .then(setProjects)
      .catch(() => setError("Could not load projects."));
  }

  useEffect(() => {
    load();
    getClients().then(setClients);
    getProjectOptions().then(setOptions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyFilters(e) {
    if (e) e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (typeFilter) params.project_type = typeFilter;
    load(params);
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEditModal(project) {
    setEditingId(project.id);
    setForm({
      name: project.name || "",
      client_id: project.client_id || "",
      project_type: project.project_type || "",
      start_date: project.start_date || "",
      deadline: project.deadline || "",
      status: project.status || "New",
      budget: project.budget ?? "",
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = { ...form, budget: form.budget === "" ? 0 : Number(form.budget) };
      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }
      setShowModal(false);
      applyFilters();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save project.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this project? This will also delete its tasks.")) return;
    await deleteProject(id);
    applyFilters();
  }

  return (
    <div>
      <div className="page-header">
        <h1>Projects</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Project
        </button>
      </div>

      <form className="filters-bar" onSubmit={applyFilters}>
        <input
          type="text"
          placeholder="Search by project or client name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 260 }}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {options.statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {options.types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button type="submit" className="btn">
          Apply
        </button>
      </form>

      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Client</th>
              <th>Type</th>
              <th>Start Date</th>
              <th>Deadline</th>
              <th>Status</th>
              <th>Budget</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>{project.name}</td>
                <td>{project.client_name}</td>
                <td>{project.project_type}</td>
                <td>{project.start_date || "-"}</td>
                <td>{project.deadline || "-"}</td>
                <td>
                  <span className={badgeClass(project.status)}>{project.status}</span>
                </td>
                <td>{formatCurrency(project.budget)}</td>
                <td className="actions-cell">
                  <button className="btn btn-small" onClick={() => openEditModal(project)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-small" onClick={() => handleDelete(project.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {projects.length === 0 && <div className="empty-state">No projects found.</div>}
      </div>

      {showModal && (
        <Modal title={editingId ? "Edit Project" : "Add Project"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label>Project Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-field form-field-full">
                <label>Client *</label>
                <select
                  required
                  value={form.client_id}
                  onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                >
                  <option value="">Select a client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Project Type *</label>
                <select
                  required
                  value={form.project_type}
                  onChange={(e) => setForm({ ...form, project_type: e.target.value })}
                >
                  <option value="">Select a type</option>
                  {options.types.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {options.statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Deadline</label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Budget ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? "Save Changes" : "Add Project"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
