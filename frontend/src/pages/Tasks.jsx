import { useEffect, useState } from "react";
import { getTasks, getTaskOptions, createTask, updateTask, deleteTask, getProjects } from "../api";
import Modal from "../components/Modal";
import { badgeClass } from "../utils";

const EMPTY_FORM = {
  project_id: "",
  title: "",
  description: "",
  status: "To do",
  due_date: "",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [projectFilter, setProjectFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function load(params = {}) {
    getTasks(params)
      .then(setTasks)
      .catch(() => setError("Could not load tasks."));
  }

  useEffect(() => {
    load();
    getProjects().then(setProjects);
    getTaskOptions().then((opts) => setStatuses(opts.statuses));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyFilters(e) {
    if (e) e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    if (projectFilter) params.project_id = projectFilter;
    load(params);
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEditModal(task) {
    setEditingId(task.id);
    setForm({
      project_id: task.project_id || "",
      title: task.title || "",
      description: task.description || "",
      status: task.status || "To do",
      due_date: task.due_date || "",
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await updateTask(editingId, form);
      } else {
        await createTask(form);
      }
      setShowModal(false);
      applyFilters();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save task.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this task?")) return;
    await deleteTask(id);
    applyFilters();
  }

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Task
        </button>
      </div>

      <form className="filters-bar" onSubmit={applyFilters}>
        <input
          type="text"
          placeholder="Search by task or project name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 260 }}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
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
              <th>Task</th>
              <th>Project</th>
              <th>Client</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  {task.title}
                  {task.description && (
                    <div style={{ fontSize: 12, color: "var(--text)" }}>{task.description}</div>
                  )}
                </td>
                <td>{task.project_name}</td>
                <td>{task.client_name}</td>
                <td>
                  <span className={badgeClass(task.status)}>{task.status}</span>
                </td>
                <td>{task.due_date || "-"}</td>
                <td className="actions-cell">
                  <button className="btn btn-small" onClick={() => openEditModal(task)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-small" onClick={() => handleDelete(task.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tasks.length === 0 && <div className="empty-state">No tasks found.</div>}
      </div>

      {showModal && (
        <Modal title={editingId ? "Edit Task" : "Add Task"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label>Project *</label>
                <select
                  required
                  value={form.project_id}
                  onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                >
                  <option value="">Select a project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.client_name})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field form-field-full">
                <label>Task Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="form-field form-field-full">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Due Date</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? "Save Changes" : "Add Task"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
