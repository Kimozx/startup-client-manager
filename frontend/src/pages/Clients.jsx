import { useEffect, useState } from "react";
import { getClients, createClient, updateClient, deleteClient } from "../api";
import Modal from "../components/Modal";

const EMPTY_FORM = {
  company_name: "",
  contact_person: "",
  email: "",
  phone: "",
  business_type: "",
  notes: "",
};

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function load(searchTerm = search) {
    getClients(searchTerm)
      .then(setClients)
      .catch(() => setError("Could not load clients."));
  }

  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    load(search);
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEditModal(client) {
    setEditingId(client.id);
    setForm({
      company_name: client.company_name || "",
      contact_person: client.contact_person || "",
      email: client.email || "",
      phone: client.phone || "",
      business_type: client.business_type || "",
      notes: client.notes || "",
    });
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await updateClient(editingId, form);
      } else {
        await createClient(form);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not save client.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this client? This will also delete its projects and tasks.")) return;
    await deleteClient(id);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <h1>Clients</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Client
        </button>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by company, contact, email or business type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ minWidth: 320 }}
        />
        <button type="submit" className="btn">
          Search
        </button>
      </form>

      {error && <p style={{ color: "var(--danger)" }}>{error}</p>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Contact Person</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Business Type</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td>{client.company_name}</td>
                <td>{client.contact_person || "-"}</td>
                <td>{client.email || "-"}</td>
                <td>{client.phone || "-"}</td>
                <td>{client.business_type || "-"}</td>
                <td>{client.notes || "-"}</td>
                <td className="actions-cell">
                  <button className="btn btn-small" onClick={() => openEditModal(client)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-small" onClick={() => handleDelete(client.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {clients.length === 0 && <div className="empty-state">No clients found.</div>}
      </div>

      {showModal && (
        <Modal title={editingId ? "Edit Client" : "Add Client"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field form-field-full">
                <label>Company Name *</label>
                <input
                  type="text"
                  required
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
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
                <label>Business Type</label>
                <input
                  type="text"
                  placeholder="e.g. Retail, Restaurant, SaaS"
                  value={form.business_type}
                  onChange={(e) => setForm({ ...form, business_type: e.target.value })}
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
                {editingId ? "Save Changes" : "Add Client"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
