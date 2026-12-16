import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

export default function Drives() {
  const { onSignOut } = useOutletContext();
  const [drives, setDrives] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadDrives() {
      try {
        const token = sessionStorage.getItem("campushire.studentToken");
        const response = await fetch("/api/drives", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          onSignOut();
          return;
        }

        if (!response.ok) throw new Error();

        const data = await response.json();
        setDrives(data.drives);
      } catch {
        if (!controller.signal.aborted) {
          setError("Couldn’t load placement drives. Refresh the page to try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDrives();
    return () => controller.abort();
  }, [onSignOut]);

  const search = query.trim().toLowerCase();
  const matches = drives.filter(drive =>
    `${drive.company} ${drive.jobRole}`.toLowerCase().includes(search)
  );

  const now = Date.now();
  const openDrives = matches.filter(drive => Date.parse(drive.deadline) > now);
  const closedDrives = matches.filter(drive => Date.parse(drive.deadline) <= now);

  return (
    <>
      <h1>Placement drives</h1>
      <p className="page-intro">
        Find a role and check its requirements and application deadline.
      </p>

      <label className="drive-search">
        Search by company or role
        <input
          type="search"
          placeholder="e.g. NovaByte or Junior Developer"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
      </label>

      {loading && <p role="status">Loading drives…</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          {drives.length === 0 && <p>No placement drives have been published yet.</p>}

          {drives.length > 0 && matches.length === 0 && (
            <p>No drives match “{query}”. Try another company or role.</p>
          )}

          <DriveGroup title="Open for applications" drives={openDrives} />
          <DriveGroup title="Closed drives" drives={closedDrives} />
        </>
      )}
    </>
  );
}

function DriveGroup({ title, drives }) {
  if (drives.length === 0) return null;

  return (
    <section className="drive-group">
      <h2>{title} <span>({drives.length})</span></h2>

      <div className="drive-grid">
        {drives.map(drive => (
          <article className="drive-card" key={drive._id}>
            <p className="drive-company">{drive.company}</p>
            <h3>{drive.jobRole}</h3>

            <dl className="drive-facts">
              <div><dt>Course</dt><dd>{drive.course}</dd></div>
              <div><dt>Graduation year</dt><dd>{drive.graduationYear}</dd></div>
              <div><dt>Minimum CGPA</dt><dd>{drive.minCgpa}</dd></div>
              <div><dt>Maximum backlogs</dt><dd>{drive.maxBacklogs}</dd></div>
            </dl>

            <p className="drive-deadline">
              Deadline ·{" "}
              <time dateTime={drive.deadline}>
                {new Date(drive.deadline).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "Asia/Kolkata",
                })} IST
              </time>
            </p>
            <Link className="drive-link" to={`/student/drives/${drive._id}`}>
  View drive →
</Link>
          </article>
        ))}
      </div>
    </section>
  );
}