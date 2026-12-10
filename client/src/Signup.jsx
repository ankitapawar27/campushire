import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name").trim();
    const email = form.get("email").trim();
    const password = form.get("password");

    setError("");

    if (!name) {
      setError("Enter your name so we can display it on your profile.");
      return;
    }

    if (password !== form.get("confirmPassword")) {
      setError("Your passwords don’t match. Please enter them again.");
      return;
    }

    setBusy(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create your account.");
        return;
      }

      navigate("/student/dashboard", {
        replace: true,
        state: { registeredEmail: email },
      });
    } catch {
      setError("Couldn’t reach CampusHire. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <img src="/campushire-mark.svg" width="38" height="38" alt="" />
          CampusHire
        </div>

        <h1>Create a student account</h1>

        <form onSubmit={register}>
          <label>
            Full name
            <input name="name" autoComplete="name" required />
          </label>

          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              aria-describedby="password-hint"
              required
            />
            <small id="password-hint">Use at least 8 characters.</small>
          </label>

          <label>
            Confirm password
            <input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
            />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button type="submit" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/student/dashboard">Sign in</Link>
        </p>
      </section>
    </main>
  );
}