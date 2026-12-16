import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

export default function LatestApplication() {
  const { onSignOut } = useOutletContext();
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadLatest() {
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

        const { applications } = await response.json();

        // An older application can have the most recent stage change.
        const sorted = [...applications].sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );

        setLatest(sorted[0] ?? null);
      } catch {
        if (!controller.signal.aborted) {
          setError("Couldn’t load your application update.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadLatest();
    return () => controller.abort();
  }, [onSignOut, attempt]);

  return (
    <section className="latest-update" aria-labelledby="latest-update-title">
      <h2 id="latest-update-title">Latest application update</h2>

      {loading && <p role="status">Loading your applications…</p>}

      {!loading && error && (
        <div>
          <p role="alert">{error}</p>
          <button type="button" onClick={() => setAttempt(value => value + 1)}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && latest && (
        <>
          <div className="update-row">
            <div>
              <h3>{latest.drive?.company ?? "Archived drive"}</h3>
              <p>{latest.drive?.jobRole ?? "Drive details unavailable"}</p>
            </div>
            <span className="update-stage">{latest.stage}</span>
          </div>
          <p>
            Updated{" "}
            <time dateTime={latest.updatedAt}>
              {new Date(latest.updatedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </time>
          </p>
        </>
      )}

      {!loading && !error && !latest && (
        <>
          <h3>No applications yet</h3>
          <p>Your first application and its stage will appear here.</p>
          <Link to="/student/drives">Explore drives →</Link>
        </>
      )}
    </section>
  );
}