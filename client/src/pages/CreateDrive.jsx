import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function CreateDrive({ onSignOut }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function publishDrive(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const deadline = new Date(form.get("deadline"));

    if (!Number.isFinite(deadline.getTime()) || deadline <= new Date()) {
      setError("Choose a deadline in the future.");
      return;
    }

    const drive = {
      company: form.get("company").trim(),
      jobRole: form.get("jobRole").trim(),
      deadline: deadline.toISOString(),
      course: form.get("course").trim(),
      graduationYear: Number(form.get("graduationYear")),
      minCgpa: Number(form.get("minCgpa")),
      maxBacklogs: Number(form.get("maxBacklogs")),
    };

    setError("");
    setSaving(true);

    try {
      const token = sessionStorage.getItem("campushire.studentToken");
      const response = await fetch("/api/officer/drives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(drive),
      });

      if (response.status === 401 || response.status === 403) {
        onSignOut();
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Unable to publish the drive.");
        return;
      }

      navigate("/officer/dashboard", {
        replace: true,
        state: { publishedCompany: result.drive.company },
      });
    } catch {
      setError("Couldn’t confirm publication. Check My published drives before retrying.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="workspace">
      <Link to="/officer/dashboard">← Back to my drives</Link>
      <h1 className="create-drive-title">Create placement drive</h1>

      <form className="academic-card create-drive-form" onSubmit={publishDrive}>
        <h2>Drive details</h2>

        <div className="profile-form-grid">
          <label>
            Company name
            <input name="company" placeholder="e.g. Cedar Labs" maxLength={100} required />
          </label>

          <label>
            Job role
            <input name="jobRole" placeholder="e.g. QA Automation Intern" maxLength={100} required />
          </label>

          <label>
            Application deadline
            <input name="deadline" type="datetime-local" required />
            <small>Enter the date and time in your computer’s local time zone.</small>
          </label>
        </div>

        <h2>Eligibility criteria</h2>

        <div className="profile-form-grid">
          <label>
            Eligible course
            <input name="course" placeholder="e.g. BCS" maxLength={80} required />
            <small>Use the course name students enter in their profiles.</small>
          </label>

          <label>
            Graduation year
            <input name="graduationYear" type="number" min="2000" max="2100"
              step="1" placeholder="e.g. 2027" required />
          </label>

          <label>
            Minimum CGPA
            <input name="minCgpa" type="number" min="0" max="10"
              step="any" placeholder="e.g. 7.5" required />
          </label>

          <label>
            Maximum active backlogs
            <input name="maxBacklogs" type="number" min="0"
              step="1" defaultValue="0" required />
          </label>
        </div>

        {error && <p className="profile-error" role="alert">{error}</p>}

        <div className="profile-actions">
          <button type="submit" className="save-profile" disabled={saving}>
            {saving ? "Publishing…" : "Publish drive"}
          </button>
        </div>
      </form>
    </main>
  );
}