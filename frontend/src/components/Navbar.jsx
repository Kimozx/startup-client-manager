import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/clients", label: "Clients" },
  { to: "/projects", label: "Projects" },
  { to: "/tasks", label: "Tasks" },
  { to: "/sales-pipeline", label: "Sales Pipeline" },
  { to: "/reports", label: "Reports" },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        Startup Client Manager
        <span className="navbar-brand-author">by Karam Khanji</span>
      </div>
      <div className="navbar-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => "navbar-link" + (isActive ? " active" : "")}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
