import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const tokenKey = "campushire.studentToken";

export default function StudentSession({ children }) {
  const { state } = useLocation();
const registeredEmail = state?.registeredEmail || "";
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey));
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function loadAccount() {
      try {
        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          sessionStorage.removeItem(tokenKey);
          setUser(null);
          setToken(null);
          setError("Your session expired. Please sign in again.");
          return;
        }

        if (!response.ok) throw new Error();

        const data = await response.json();
        setUser(data.user);
        setError("");
      } catch {
        if (!controller.signal.aborted) {
          setError("Couldn’t load your account. Check that the backend is running.");
        }
      }
    }

    loadAccount();
    return () => controller.abort();
  }, [token, retry]);

  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      if (response.status === 401) {
        setError("Check your email and password, then try again.");
        return;
      }
      if (!response.ok) throw new Error();

      const data = await response.json();
      if (data.user.role !== "student") {
        setError("This is the student portal. Use your student account.");
        return;
      }

      sessionStorage.setItem(tokenKey, data.token);
      setToken(data.token);
    } catch {
      setError("Couldn’t reach CampusHire. Check PowerShell 1 and try again.");
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    sessionStorage.removeItem(tokenKey);
    setToken(null);
    setUser(null);
    setError("");
  }

  function updateProfile(academicProfile) {
  setUser(previous => ({
    ...previous,
    academicProfile,
  }));
}

if (user) return children(user, signOut, updateProfile);

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <img src="/campushire-mark.svg" width="38" height="38" alt="" />
          CampusHire
        </div>

        <h1>{token ? "Opening your workspace" : "Student sign in"}</h1>
        {!token && registeredEmail && (
  <p className="auth-success" role="status">
    Account created. Sign in with your new password.
  </p>
)}
        {error && <p className="login-error" role="alert">{error}</p>}

        {token ? (
          error && (
            <button onClick={() => { setError(""); setRetry(retry + 1); }}>
              Try again
            </button>
          )
        ) : (
          <form onSubmit={signIn}>
            <label>
              Email address
              <input
  name="email"
  type="email"
  autoComplete="username"
  defaultValue={registeredEmail}
  required
/>
            </label>
            <label>
              Password
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            <button type="submit" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        )}
        {!token && (
  <p className="auth-switch">
    New to CampusHire? <Link to="/signup">Create account</Link>
  </p>
)}
      </section>
    </main>
  );
}