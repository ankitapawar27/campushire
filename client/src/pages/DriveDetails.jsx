import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";

export default function DriveDetails() {
  const { driveId } = useParams();

  // Reset the page state when a different drive is opened.
  return <DriveRecord key={driveId} driveId={driveId} />;
}

function DriveRecord({ driveId }) {
  const { onSignOut } = useOutletContext();
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);
  const [reload, setReload] = useState(0);

  const url = `/api/drives/${driveId}`;
  const token = sessionStorage.getItem("campushire.studentToken");

  useEffect(() => {
    const controller = new AbortController();

    async function loadDrive() {
      try {
        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          onSignOut();
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load this drive.");
        }

        setDetails(data);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      }
    }

    loadDrive();
    return () => controller.abort();
  }, [url, token, onSignOut, reload]);

  async function apply() {
    setApplying(true);
    setError("");

    try {
      const response = await fetch(`${url}/apply`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        onSignOut();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        // Recheck the stage, eligibility, and deadline after a rejected submission.
        setReload(value => value + 1);
        throw new Error(data.message || "Unable to submit your application.");
      }

      setDetails(previous => ({
        ...previous,
        application: data.application,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  }

  if (!details) {
    return (
      <>
        <Link to="/student/drives">← Back to drives</Link>
        {error ? <p role="alert">{error}</p> : <p role="status">Loading drive…</p>}
      </>
    );
  }

  const { drive, driveOpen, eligibility, application } = details;
  const eligible = eligibility.status === "eligible";

  return (
    <div className="drive-detail">
      <Link to="/student/drives">← Back to drives</Link>

      <header>
        <p className="drive-company">{drive.company}</p>
        <h1>{drive.jobRole}</h1>
        <p className="page-intro">
          Deadline · {new Date(drive.deadline).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          })} IST
        </p>
      </header>

      <section className="drive-card">
        <h2>Your eligibility</h2>

        {eligibility.status === "profile_incomplete" ? (
          <p>
            Complete your academic details to check eligibility.{" "}
            <Link to="/student/profile">Open Profile →</Link>
          </p>
        ) : (
          <>
            <p>{eligible ? "You meet all four requirements." : "Review the requirements below."}</p>

            <div className="eligibility-scroll">
              <table className="eligibility-table">
                <thead>
                  <tr>
                    <th scope="col">Criterion</th>
                    <th scope="col">Required</th>
                    <th scope="col">Your profile</th>
                    <th scope="col">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {eligibility.checks.map(check => (
                    <tr key={check.criterion}>
                      <th scope="row">{check.criterion}</th>
                      <td>{check.requirement}</td>
                      <td>{check.yourValue}</td>
                      <td className={check.met ? "check-pass" : "check-miss"}>
                        {check.met ? "Met" : "Unmet"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="application-action">
          {application ? (
            <strong role="status">Your application · {application.stage}</strong>
          ) : !driveOpen ? (
            <strong>Applications closed</strong>
          ) : (
            <button className="save-profile" onClick={apply} disabled={!eligible || applying}>
              {applying ? "Submitting…" : "Apply for drive"}
            </button>
          )}
        </div>

        {error && <p className="profile-error" role="alert">{error}</p>}
      </section>
    </div>
  );
}