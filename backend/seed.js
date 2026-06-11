// Populates the database with demo data for Karam Khanji's Startup Client Manager.
// Run with: node seed.js
const db = require("./db");

const insertClient = db.prepare(
  `INSERT INTO clients (company_name, contact_person, email, phone, business_type, notes)
   VALUES (?, ?, ?, ?, ?, ?)`
);

const insertProject = db.prepare(
  `INSERT INTO projects (name, client_id, project_type, start_date, deadline, status, budget)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);

const insertTask = db.prepare(
  `INSERT INTO tasks (project_id, title, description, status, due_date)
   VALUES (?, ?, ?, ?, ?)`
);

const insertLead = db.prepare(
  `INSERT INTO leads (name, contact_person, email, phone, status, estimated_value, notes)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);

db.exec("DELETE FROM tasks; DELETE FROM projects; DELETE FROM leads; DELETE FROM clients;");

const clients = [
  ["Acme Retail", "Jane Doe", "jane@acme.com", "555-1234", "Retail", "Long-term client, prefers email updates."],
  ["BlueWave Cafe", "Sam Lee", "sam@bluewave.com", "555-5678", "Restaurant", "Wants a loyalty program down the line."],
  ["Sunrise Fitness", "Maria Gomez", "maria@sunrisefit.com", "555-9012", "Health & Fitness", "Referred by Acme Retail."],
  ["Northstar Consulting", "Tom Becker", "tom@northstar.co", "555-3456", "Professional Services", "Interested in a full rebrand."],
];

const clientIds = clients.map((c) => insertClient.run(...c).lastInsertRowid);

const projects = [
  ["Acme Website Redesign", clientIds[0], "Website", "2026-01-10", "2026-03-01", "In progress", 5000],
  ["Acme Spring Sale Flyer", clientIds[0], "Marketing material", "2026-02-01", "2026-02-10", "Completed", 600],
  ["BlueWave Branding Refresh", clientIds[1], "Graphic design", "2026-02-01", "2026-02-20", "Completed", 1500],
  ["BlueWave Online Ordering Site", clientIds[1], "Website", "2026-04-01", "2026-06-01", "New", 7000],
  ["Sunrise Fitness Business Plan", clientIds[2], "Business model", "2026-03-01", "2026-04-15", "Waiting for client", 2500],
  ["Northstar Sales Deck", clientIds[3], "Sales presentation", "2026-05-01", "2026-05-20", "In progress", 1800],
];

const projectIds = projects.map((p) => insertProject.run(...p).lastInsertRowid);

const tasks = [
  [projectIds[0], "Design homepage mockup", "Create initial wireframes and visual design", "Done", "2026-01-25"],
  [projectIds[0], "Build responsive navigation", "Implement nav bar for mobile and desktop", "In progress", "2026-02-10"],
  [projectIds[0], "Set up contact form", "Connect form to email notifications", "To do", "2026-02-20"],
  [projectIds[2], "Design new logo", "Three concepts for client review", "Done", "2026-02-08"],
  [projectIds[2], "Create brand style guide", "Colors, fonts, and usage rules", "Done", "2026-02-18"],
  [projectIds[3], "Plan menu/category structure", null, "To do", "2026-04-15"],
  [projectIds[4], "Draft executive summary", null, "To do", "2026-03-15"],
  [projectIds[5], "Outline presentation structure", null, "To do", "2026-05-05"],
];

for (const t of tasks) insertTask.run(...t);

const leads = [
  ["Sunrise Gym Expansion", "Mark Allen", "mark@sunrisegym.com", "555-7777", "New lead", 3000, "Wants a second location website."],
  ["Urban Eats", "Lily Chen", "lily@urbaneats.com", "555-8888", "Proposal sent", 4500, "Proposal sent for full branding + website package."],
  ["Pinecrest Realty", "David Kim", "david@pinecrestrealty.com", "555-2222", "Meeting scheduled", 6000, "Meeting scheduled to discuss listings site."],
  ["Greenfield Landscaping", "Anna Brooks", "anna@greenfieldlc.com", "555-3333", "Contacted", 2200, "Follow up after initial call."],
  ["Maple Street Bakery", "Chris Park", "chris@maplebakery.com", "555-4444", "Won", 1800, "Signed for graphic design package."],
  ["Old Town Garage", "Pat Romero", "pat@oldtowngarage.com", "555-5555", "Lost", 1200, "Went with a competitor."],
];

for (const l of leads) insertLead.run(...l);

console.log("Database seeded with demo data:");
console.log(`  ${clients.length} clients`);
console.log(`  ${projects.length} projects`);
console.log(`  ${tasks.length} tasks`);
console.log(`  ${leads.length} leads`);
