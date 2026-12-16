import { useEffect, useState } from "react";

export default function OfficerDashboard({ user, onSignOut }) {
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    const controller = new AbortController();

    async function checkAccess() {
      try {
        const token = sessionStorage.getItem("campushire.studentToken");

        const response = await fetch("/api/officer/access", {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          onSignOut();
          return;
        }

        if (!response.ok) throw new Error();
        setAccess("confirmed");
      } catch {
        if (!controller.signal.aborted) setAccess("error");
      }
    }

    checkAccess();
    return () => controller.abort();
  }, [onSignOut]);

  return (
    <main className="workspace">
      <div className="officer-topbar">
        <div className="login-brand">
          <img src="/campushire-mark.svg" width="38" height="38" alt="" />
          CampusHire
        </div>

        <button className="officer-signout" type="button" onClick={onSignOut}>
          Sign out
        </button>
      </div>

      <h1>Placement officer dashboard</h1>
      <p className="page-intro">Welcome, {user.name}.</p>

      <section className="application-entry">
        <h2>Officer account</h2>
        <p>{user.email}</p>

        {access === "checking" && <p role="status">Checking officer access…</p>}
        {access === "confirmed" && <p role="status">Placement officer access confirmed.</p>}
        {access === "error" && (
          <p role="alert">
            Couldn’t verify access. Check that the backend is running, then refresh.
          </p>
        )}
      </section>
    </main>
  );
}