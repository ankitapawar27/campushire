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
import Signup from "./Signup";
import StudentSession from "./StudentSession";
import Profile from "./pages/Profile";
import LatestApplication from "./pages/LatestApplication";
import Drives from "./pages/Drives";
import DriveDetails from "./pages/DriveDetails";
import MyApplications from "./pages/MyApplications";
import OfficerDashboard from "./pages/OfficerDashboard";
import CreateDrive from "./pages/CreateDrive";
const pages = [
  { path: "dashboard", label: "Dashboard" },
  { path: "drives", label: "Drives" },
  { path: "applications", label: "My Applications" },
  { path: "profile", label: "Profile" },
];

function StudentLayout({ user, onSignOut, onProfileSaved }) {
  const words = user.name.trim().split(/\s+/);
  const initials = (
    words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")
  ).toUpperCase();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/student/dashboard" aria-label="CampusHire dashboard">
          <img
  className="brand-mark"
  src="/campushire-mark.svg"
  alt=""
  width="38"
  height="38"
/>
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
        <div className="sidebar-account">
  <Link className="account-link" to="/student/profile">
    <span className="account-avatar" aria-hidden="true">{initials}</span>
    <span className="account-text">
      <strong>{user.name}</strong>
      <small>Student</small>
    </span>
  </Link>
  <button type="button" className="signout-button" onClick={onSignOut}>
    Sign out
  </button>
</div>
      </aside>

      <main className="workspace">
        <Outlet context={{ user, onProfileSaved, onSignOut }} />
      </main>
    </div>
  );
}

<LatestApplication />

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
        <Route path="/signup" element={<Signup />} />
<Route path="/signup/officer" element={<Signup isOfficer />} />
        {["/officer/dashboard", "/officer/drives/:driveId/applicants"].map(path => (
  <Route
    key={path}
    path={path}
    element={
      <StudentSession>
        {(user, signOut) =>
          user.role === "officer" ? (
            <OfficerDashboard user={user} onSignOut={signOut} />
          ) : (
            <Navigate to="/student/dashboard" replace />
          )
        }
      </StudentSession>
    }
  />
  
))}
<Route
  path="/officer/drives/new"
  element={
    <StudentSession>
      {(user, signOut) =>
        user.role === "officer" ? (
          <CreateDrive onSignOut={signOut} />
        ) : (
          <Navigate to="/student/dashboard" replace />
        )
      }
    </StudentSession>
  }
/>
        <Route path="/" element={<Navigate to="/student/dashboard" replace />} />
        <Route path="/student" element={
  <StudentSession>
    {(user, signOut, updateProfile) =>
  user.role === "officer" ? (
    <Navigate to="/officer/dashboard" replace />
  ) : (
    <StudentLayout
      user={user}
      onSignOut={signOut}
      onProfileSaved={updateProfile}
    />
  )
}
  </StudentSession>
}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="drives" element={<Drives />} />
          <Route path="drives/:driveId" element={<DriveDetails />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="profile" element={<Profile />} />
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