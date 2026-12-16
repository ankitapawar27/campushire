import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const { user, onProfileSaved, onSignOut } = useOutletContext();

  const [form, setForm] = useState({
    course: user.academicProfile?.course ?? "",
    graduationYear: user.academicProfile?.graduationYear ?? "",
    cgpa: user.academicProfile?.cgpa ?? "",
    activeBacklogs: user.academicProfile?.activeBacklogs ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const names = user.name.trim().split(/\s+/);

  const initials = (
    names[0][0] +
    (names.length > 1 ? names[names.length - 1][0] : "")
  ).toUpperCase();

  const completed = Object.values(form).filter(
    value => String(value).trim() !== ""
  ).length;

  const progress = Math.round(((completed + 2) / 6) * 100);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  }

  async function saveProfile(event) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const token = sessionStorage.getItem(
        "campushire.studentToken"
      );

      const response = await fetch("/api/auth/me/academics", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          course: form.course.trim(),
          graduationYear: Number(form.graduationYear),
          cgpa: Number(form.cgpa),
          activeBacklogs: Number(form.activeBacklogs),
        }),
      });

      if (response.status === 401) {
        onSignOut();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to save profile.");
        return;
      }

      onProfileSaved(data.academicProfile);
      setForm(data.academicProfile);
      setMessage("Your academic profile has been saved.");
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="profile-page">
      <h1>My Profile</h1>

      <p className="page-intro">
        Manage your personal information and academic details.
      </p>

      <div className="profile-layout">

        <section className="profile-summary">
          <div className="profile-cover"></div>

          <div className="profile-avatar">{initials}</div>

          <h2>{user.name}</h2>

          <p className="profile-email">{user.email}</p>

          <span className="student-badge">Student</span>

          <div className="completion-section">
            <div className="completion-heading">
              <span>Profile completion</span>
              <strong>{progress}%</strong>
            </div>

            <progress
              className="completion-bar"
              value={progress}
              max="100"
              aria-label="Profile completion"
            />

            <p>
              {progress === 100
                ? "All academic fields are filled."
                : "Complete your academic details to check eligibility."}
            </p>
          </div>
        </section>

        <section className="academic-card">
          <h2>Academic Information</h2>

          <p className="academic-description">
            These details determine your placement eligibility.
          </p>

          <form onSubmit={saveProfile}>
            <div className="profile-form-grid">

              <label>
                Course
                <input
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="e.g. BCS"
                  maxLength={80}
                  required
                />
              </label>

              <label>
                Graduation Year
                <input
                  type="number"
                  name="graduationYear"
                  value={form.graduationYear}
                  onChange={handleChange}
                  placeholder="e.g. 2027"
                  min="2000"
                  max="2100"
                  required
                />
              </label>

              <label>
                Current CGPA
                <input
                  type="number"
                  name="cgpa"
                  value={form.cgpa}
                  onChange={handleChange}
                  placeholder="e.g. 8.50"
                  min="0"
                  max="10"
                  step="0.01"
                  required
                />
              </label>

              <label>
                Active Backlogs
                <input
                  type="number"
                  name="activeBacklogs"
                  value={form.activeBacklogs}
                  onChange={handleChange}
                  placeholder="e.g. 0"
                  min="0"
                  step="1"
                  required
                />
              </label>

            </div>

            {message && (
              <p className="profile-success" role="status">
                {message}
              </p>
            )}

            {error && (
              <p className="profile-error" role="alert">
                {error}
              </p>
            )}

            <div className="profile-actions">
              <button
                type="submit"
                className="save-profile"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}