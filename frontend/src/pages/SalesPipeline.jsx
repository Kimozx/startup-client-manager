import { useEffect, useState } from "react";
import { getLeads, getLeadOptions, createLead, updateLead, deleteLead } from "../api";
import Modal from "../components/Modal";
import { badgeClass, formatCurrency } from "../utils";

const EMPTY_FORM = {
  name: "",
  contact_person: "",
  email: "",
  phone: "",
  status: "New lead",
  estimated_value: "",
  notes: "",
};

export default function SalesPipeline() {
  const [leads, setLeads] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function load(params = {}) {
    getLeads(params)
      .then(setLeads)
      .catch(() => setError("Could not load sales leads."));
  }

  useEffect(() => {
    load();
    getLeadOptions().then((opts) => setStatuses(opts.statuses));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyFilters(e) {
    if (e) e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;
    load(params);
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEditModal(lead) {
    setEditingId(lead.id);
    setForm({
      name: lead.name || "",
      contact_person: lead.contact_person || "",
      email: lead.email || "",
      phone: lead.phone || "",
      status: lead.status || "New lead",
      estimated_value: lead.estimated_value ?? "",
      notes: lead.notes || "",
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = { ...form, estimated_value: form.estimated_value === "" ? 0 : Number(form.estimated_value) };
      if (editingId) {
        await updateLead(editingId, payload);
      } else {
        await createLead(payload);
      }
      setShowModal(false);
      applyFilters();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save lead.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this lead?")) return;
    await deleteLead(id);
    applyFilters();
  }

  return (
    <div>
      <div className="page-header">
        <h1>Sales Pipeline</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Lead
        </button>
      </div>

      <form className="filters-bar" onSubmit={applyFilters}>
        <input
          type="text"
          placeholder="Search by name, contact or email..."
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
        <button type="submit" className="btn">
          Apply
        </button>
      </form>

      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Lead / Company</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Estimated Value</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>{lead.name}</td>
                <td>{lead.contact_person || "-"}</td>
                <td>{lead.email || "-"}</td>
                <td>{lead.phone || "-"}</td>
                <td>
                  <span className={badgeClass(lead.status)}>{lead.status}</span>
                </td>
                <td>{formatCurrency(lead.estimated_value)}</td>
                <td>{lead.notes || "-"}</td>
                <td className="actions-cell">
                  <button className="btn btn-small" onClick={() => openEditModal(lead)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-small" onClick={() => handleDelete(lead.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && <div className="empty-state">No leads found.</div>}
      </div>

      {showModal && (
        <Modal title={editingId ? "Edit Lead" : "Add Lead"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label>Lead / Company Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Contact Person</label>
                <input
                  type="text"
                  value={form.contact_person}
                  onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                <label>Estimated Value ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.estimated_value}
                  onChange={(e) => setForm({ ...form, estimated_value: e.target.value })}
                />
              </div>
              <div className="form-field form-field-full">
                <label>Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? "Save Changes" : "Add Lead"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
