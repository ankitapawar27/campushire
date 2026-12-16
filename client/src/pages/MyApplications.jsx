import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export default function MyApplications() {
  const { onSignOut } = useOutletContext();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplications() {
      setLoading(true);
      setError("");

      try {
        const token = sessionStorage.getItem("campushire.studentToken");
        const response = await fetch("/api/applications/me", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          onSignOut();
          return;
        }

        if (!response.ok) throw new Error();

        const data = await response.json();
        setApplications(data.applications);
      } catch {
        if (!controller.signal.aborted) {
          setError("Couldn’t load your applications. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadApplications();
    return () => controller.abort();
  }, [onSignOut, attempt]);

  return (
    <>
      <h1>My Applications</h1>
      <p className="page-intro">
        Track the placement drives you’ve applied to and your current stage.
      </p>

      {loading && <p className="application-feedback" role="status">Loading applications…</p>}

      {error && (
        <div className="application-feedback" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setAttempt(value => value + 1)}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && applications.length === 0 && (
        <section className="application-entry">
          <h2>No applications yet</h2>
          <p>Once you apply to a drive, you can follow its progress here.</p>
          <Link className="drive-link" to="/student/drives">Explore drives →</Link>
        </section>
      )}

      {!loading && !error && applications.map(application => (
        <article className="application-entry" key={application._id}>
          <div className="application-heading">
            <div>
              <p className="drive-company">
                {application.drive?.company ?? "Archived drive"}
              </p>
              <h2>{application.drive?.jobRole ?? "Drive details unavailable"}</h2>
            </div>

            <span className="stage-pill" data-stage={application.stage}>
              {application.stage}
            </span>
          </div>

          <dl className="application-dates">
            <div>
              <dt>Applied on</dt>
              <dd>{dateFormat.format(new Date(application.createdAt))}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{dateFormat.format(new Date(application.updatedAt))}</dd>
            </div>
          </dl>

          {application.drive && (
            <Link className="drive-link" to={`/student/drives/${application.drive._id}`}>
              View drive details →
            </Link>
          )}
        </article>
      ))}
    </>
  );
}