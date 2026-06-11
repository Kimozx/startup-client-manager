# Startup Client Manager

A full-stack web app for a digital solutions startup to manage clients,
projects, tasks, and the sales pipeline.

**Author:** Karam Khanji

- **Frontend:** React + Vite, React Router, Recharts, Axios
- **Backend:** Node.js + Express
- **Database:** SQLite (via Node's built-in `node:sqlite` module — no native build step)

## Project Structure

```
startup-client-manager/
├── backend/
│   ├── server.js        # Express app entry point
│   ├── db.js             # SQLite connection + schema
│   ├── routes/
│   │   ├── clients.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   ├── leads.js
│   │   └── dashboard.js
│   └── data.sqlite       # created automatically on first run
└── frontend/
    └── src/
        ├── api.js         # API client functions
        ├── App.jsx         # routes
        ├── components/     # Navbar, Modal, StatCard
        └── pages/           # Dashboard, Clients, Projects, Tasks, SalesPipeline, Reports
```

## Requirements

- Node.js 22.5 or newer (uses the built-in `node:sqlite` module)

## Running the app

### 1. Backend (API server)

```bash
cd backend
npm install
npm start
```

The API runs on **http://localhost:4001**.
A `data.sqlite` file is created automatically with all tables on first run.

Optionally, populate the database with demo data (4 clients, 6 projects,
8 tasks, 6 sales leads):

```bash
npm run seed
```

This clears any existing data and inserts the sample records, useful for
exploring the dashboard, charts, and reports right away.

### 2. Frontend (React app)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs on **http://localhost:5173** and proxies `/api` requests to
the backend on port 4001 (configured in `vite.config.js`).

Open http://localhost:5173 in your browser.

## Pages

1. **Dashboard** — key stats (total clients, active/completed projects, open
   leads, total estimated revenue) plus charts for project status and the
   sales pipeline.
2. **Clients** — add, edit, delete, and search clients (company, contact,
   email, phone, business type, notes).
3. **Projects** — add, edit, delete projects linked to a client; filter by
   status/type and search by name.
4. **Tasks** — add, edit, delete tasks linked to a project; filter by status
   and project.
5. **Sales Pipeline** — track leads through New lead → Contacted → Meeting
   scheduled → Proposal sent → Won/Lost; filter by status.
6. **Reports** — charts for project status/type breakdowns, revenue by
   project type, and pipeline value by status.

## API Overview

All endpoints are prefixed with `/api`.

| Resource | Endpoints |
|---|---|
| Clients | `GET/POST /clients`, `GET/PUT/DELETE /clients/:id` |
| Projects | `GET/POST /projects`, `GET/PUT/DELETE /projects/:id`, `GET /projects/meta/options` |
| Tasks | `GET/POST /tasks`, `PUT/DELETE /tasks/:id`, `GET /tasks/meta/options` |
| Leads | `GET/POST /leads`, `PUT/DELETE /leads/:id`, `GET /leads/meta/options` |
| Dashboard | `GET /dashboard/summary`, `GET /dashboard/reports` |

Search and filters use query params, e.g. `GET /api/projects?status=In progress&search=acme`.
