import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

const deadlineFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default function OfficerDashboard({ user, onSignOut }) {
  const { driveId } = useParams();

  return (
    <main className="workspace">
      <div className="officer-topbar">
        <Link className="login-brand" to="/officer/dashboard">
          <img src="/campushire-mark.svg" width="38" height="38" alt="" />
          CampusHire
        </Link>
        <button className="officer-signout" type="button" onClick={onSignOut}>
          Sign out
        </button>
      </div>

      <OfficerView
        key={driveId || "dashboard"}
        driveId={driveId}
        user={user}
        onSignOut={onSignOut}
      />
    </main>
  );
}

function OfficerView({ driveId, user, onSignOut }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const { state } = useLocation();
  const token = sessionStorage.getItem("campushire.studentToken");
  const url = driveId
    ? `/api/officer/drives/${driveId}/applicants`
    : "/api/officer/drives";

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          onSignOut();
          return;
        }

        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load this page.");

        setData(result);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      }
    }

    load();
    return () => controller.abort();
  }, [url, token, onSignOut, attempt]);

  async function updateStage(applicationId, action) {
    setSavingId(applicationId);
    setError("");

    try {
      const response = await fetch(`${url}/${applicationId}/${action}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401 || response.status === 403) {
        onSignOut();
        return;
      }

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update the application stage.");

      setData(previous => ({
        ...previous,
        applicants: previous.applicants.map(application =>
          application._id === applicationId
            ? { ...application, stage: result.application.stage }
            : application
        ),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <>
      {driveId && <Link to="/officer/dashboard">← Back to my drives</Link>}

      <h1>{driveId ? "Drive applicants" : "Placement officer dashboard"}</h1>

      <p className="page-intro">
        {driveId
          ? data && `${data.drive.company} · ${data.drive.jobRole}`
          : `Welcome, ${user.name}.`}
      </p>

      {error && (
        <div className="application-feedback" role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setAttempt(value => value + 1);
            }}
          >
            Reload list
          </button>
        </div>
      )}

      {!data && !error && <p role="status">Loading…</p>}

      {data && !driveId && (
        <section className="application-entry">
          <div className="officer-section-heading">
  <h2>My published drives</h2>
  <Link className="publish-drive-link" to="/officer/drives/new">
    + Create drive
  </Link>
</div>

{state?.publishedCompany && (
  <p className="auth-success" role="status">
    Drive published for {state.publishedCompany}.
  </p>
)}
          {data.drives.length === 0 && <p>You haven’t published a drive yet.</p>}

          {data.drives.map(drive => (
            <article className="officer-list-row" key={drive._id}>
              <div>
                <p className="drive-company">{drive.company}</p>
                <h3>{drive.jobRole}</h3>
                <p>Deadline · {deadlineFormat.format(new Date(drive.deadline))} IST</p>
              </div>
              <Link className="drive-link" to={`/officer/drives/${drive._id}/applicants`}>
                View applicants →
              </Link>
            </article>
          ))}
        </section>
      )}

      {data && driveId && (
        <section className="application-entry">
          <h2>Applicants ({data.applicants.length})</h2>
          {data.applicants.length === 0 && <p>No students have applied yet.</p>}

          {data.applicants.map(application => (
            <article className="officer-list-row" key={application._id}>
              <div>
                <h3>{application.student?.name ?? "Former student"}</h3>
                <p>{application.student?.email}</p>
                <p>CGPA · {application.student?.academicProfile?.cgpa ?? "Unavailable"}</p>
              </div>

              <div className="officer-row-actions">
                <span className="stage-pill" data-stage={application.stage}>
                  {application.stage}
                </span>

                {["Applied", "Shortlisted"].includes(application.stage) && (
  <button
    className="save-profile"
    type="button"
    disabled={savingId !== null}
    onClick={() => {
      const action = application.stage === "Applied" ? "shortlist" : "interview";
      updateStage(application._id, action);
    }}
  >
    {savingId === application._id
      ? "Saving…"
      : application.stage === "Applied"
        ? "Shortlist"
        : "Move to interview"}
        
  </button>  
)}
{application.stage === "Interview" && (
  <>
    <button
      type="button"
      className="save-profile"
      disabled={savingId !== null}
      onClick={() => updateStage(application._id, "select")}
    >
      Mark selected
    </button>

    <button
      type="button"
      className="officer-signout"
      disabled={savingId !== null}
      onClick={() => updateStage(application._id, "reject")}
    >
      Mark rejected
    </button>
  </>
)}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}