import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// --- Clients ---------------------------------------------------------------

export const getClients = (search = "") =>
  api.get("/clients", { params: search ? { search } : {} }).then((r) => r.data);

export const createClient = (data) => api.post("/clients", data).then((r) => r.data);

export const updateClient = (id, data) => api.put(`/clients/${id}`, data).then((r) => r.data);

export const deleteClient = (id) => api.delete(`/clients/${id}`);

// --- Projects ----------------------------------------------------------------

export const getProjects = (params = {}) => api.get("/projects", { params }).then((r) => r.data);

export const getProjectOptions = () => api.get("/projects/meta/options").then((r) => r.data);

export const createProject = (data) => api.post("/projects", data).then((r) => r.data);

export const updateProject = (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data);

export const deleteProject = (id) => api.delete(`/projects/${id}`);

// --- Tasks ---------------------------------------------------------------

export const getTasks = (params = {}) => api.get("/tasks", { params }).then((r) => r.data);

export const getTaskOptions = () => api.get("/tasks/meta/options").then((r) => r.data);

export const createTask = (data) => api.post("/tasks", data).then((r) => r.data);

export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data);

export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// --- Leads (Sales Pipeline) ------------------------------------------------

export const getLeads = (params = {}) => api.get("/leads", { params }).then((r) => r.data);

export const getLeadOptions = () => api.get("/leads/meta/options").then((r) => r.data);

export const createLead = (data) => api.post("/leads", data).then((r) => r.data);

export const updateLead = (id, data) => api.put(`/leads/${id}`, data).then((r) => r.data);

export const deleteLead = (id) => api.delete(`/leads/${id}`);

// --- Dashboard / Reports -----------------------------------------------------

export const getDashboardSummary = () => api.get("/dashboard/summary").then((r) => r.data);

export const getReports = () => api.get("/dashboard/reports").then((r) => r.data);

export default api;
