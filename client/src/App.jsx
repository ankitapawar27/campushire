import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import "./App.css";

const pages = [
  { path: "dashboard", label: "Dashboard" },
  { path: "drives", label: "Drives" },
  { path: "applications", label: "My Applications" },
  { path: "profile", label: "Profile" },
];

function StudentLayout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/student/dashboard" aria-label="CampusHire dashboard">
          <span className="brand-mark" aria-hidden="true">CH</span>
          CampusHire
        </Link>

        <nav className="navigation" aria-label="Student navigation">
          {pages.map((page) => (
            <NavLink
              key={page.path}
              to={`/student/${page.path}`}
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              {page.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <Outlet />
      </main>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
      <p className="page-intro">Your campus placement workspace.</p>

      <div className="dashboard-links">
        <Link className="action-card" to="/student/drives">
          <h2>Explore drives <span aria-hidden="true">→</span></h2>
          <p>Review job roles, application deadlines, and eligibility criteria.</p>
        </Link>

        <Link className="action-card" to="/student/applications">
          <h2>Track applications <span aria-hidden="true">→</span></h2>
          <p>Follow the progress of the drives you’ve applied to.</p>
        </Link>
      </div>
    </>
  );
}

function PageHeading({ title, description }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="page-intro">{description}</p>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/student/dashboard" replace />} />

        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="drives" element={
            <PageHeading title="Drives" description="Explore campus opportunities and check your eligibility." />
          } />
          <Route path="applications" element={
            <PageHeading title="My Applications" description="Track your placement applications and their current stages." />
          } />
          <Route path="profile" element={
            <PageHeading title="Profile" description="Your account and academic details for placement eligibility." />
          } />
        </Route>

        <Route path="*" element={
          <main className="workspace">
            <h1>Page not found</h1>
            <Link to="/student/dashboard">Return to dashboard</Link>
          </main>
        } />
      </Routes>
    </BrowserRouter>
  );
}