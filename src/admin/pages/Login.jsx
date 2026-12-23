import { Link } from "react-router-dom";
import { APP_CONFIG } from '../shared/apiEndpoints.js';
import { ADMIN_ENDPOINTS } from '../shared/apiEndpoints.js';
import { useState } from "react";
import { api } from "../api.js";
import { Message } from "../components/Common.jsx";
import logo from '../../assets/logo-light.png';

export default function Login({ onLogin }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError(""); setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const result = await api(ADMIN_ENDPOINTS.LOGIN, "POST", { username: fields.get("username"), password: fields.get("password") });
      onLogin(result.account);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="entry">
    <div className="entry-cover"><img src={logo} alt="Kala Ka Kissa" /></div>
    <main className="entry-sheet">
      <h1 className="admin-title">Sign in</h1>
      <Message error={error} />
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="username">Username or email</label>
        <input id="username" name="username" className="form-control mb-3" autoComplete="username" required />
        <label className="form-label" htmlFor="password">Password</label>
        <input id="password" name="password" className="form-control mb-3" type="password" autoComplete="current-password" required />
        <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="entry-links">
        <Link to="/register">Register as a vendor or artist</Link>
        <a href={APP_CONFIG.websiteOrigin}>Back to website</a>
      </p>
    </main>
  </div>;
}
