import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_ENDPOINTS, APP_CONFIG } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { Message } from '../components/Common.jsx';
import logo from '../../assets/logo-light.png';

function Field({ name, label, hint, wide, children, ...input }) {
  const hintId = hint ? name + '-hint' : undefined;
  return (
    <div className={wide ? 'col-12' : 'col-md-6'}>
      <label htmlFor={name} className="form-label">{label}</label>
      {children || <input id={name} name={name} className="form-control" aria-describedby={hintId} {...input} />}
      {hint && <div id={hintId} className="form-text">{hint}</div>}
    </div>
  );
}

export default function Register({ onLogin }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const fields = new FormData(event.currentTarget);
    try {
      const result = await api(ADMIN_ENDPOINTS.REGISTER, 'POST', fields);
      onLogin(result.account);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="entry entry--register">
      <aside className="entry-cover">
        <img src={logo} alt="Kala Ka Kissa" />
        <div className="register-guide">
          <h2>How it works</h2>
          <ol>
            <li>Fill in this form and add your documents.</li>
            <li>Our team checks your KYC.</li>
            <li>Once approved, you can start selling.</li>
          </ol>
          <h2>Keep these ready</h2>
          <ul>
            <li>Aadhar number and a photo of the card</li>
            <li>PAN number and a photo of the card</li>
            <li>GST number, if you have one</li>
          </ul>
        </div>
      </aside>
      <main className="entry-sheet">
        <h1 className="admin-title">Register as a vendor, artist or organiser</h1>
        <p className="register-intro">Already registered? <Link to="/login">Sign in</Link></p>
        <form onSubmit={submit}>
          <fieldset>
            <legend>Your account</legend>
            <div className="row g-3">
              <Field name="username" label="Username" required minLength={3} maxLength={40} autoComplete="off" hint="You can sign in with this or your email." />
              <Field name="email" label="Email" type="email" required autoComplete="email" />
              <Field name="password" label="Password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters, with a number." />
            </div>
          </fieldset>
          <fieldset>
            <legend>You and your business</legend>
            <div className="row g-3">
              <Field name="fullName" label="Full name" required autoComplete="name" />
              <Field name="phone" label="Phone number" type="tel" required autoComplete="tel" hint="10 to 15 digits." />
              <Field name="companyName" label="Company or shop name" required autoComplete="organization" />
              <Field name="gstNumber" label="GST number (optional)" placeholder="15-character GSTIN" />
              <Field name="address" label="Complete address" wide>
                <textarea id="address" name="address" rows={2} className="form-control" required minLength={5} autoComplete="street-address" />
              </Field>
            </div>
          </fieldset>
          <fieldset>
            <legend>Identity documents</legend>
            <div className="row g-3">
              <Field name="aadharNumber" label="Aadhar number" required maxLength={14} inputMode="numeric" placeholder="123456789012" />
              <Field name="aadharImage" label="Photo of Aadhar card" type="file" accept="image/png,image/jpeg,image/webp" required hint="PNG, JPG or WebP, up to 8 MB." />
              <Field name="panNumber" label="PAN number" className="form-control text-uppercase" required maxLength={10} placeholder="ABCDE1234F" />
              <Field name="panImage" label="Photo of PAN card" type="file" accept="image/png,image/jpeg,image/webp" required hint="PNG, JPG or WebP, up to 8 MB." />
            </div>
          </fieldset>
          <Message error={error} />
          <button className="btn btn-primary register-submit" disabled={busy}>
            {busy ? 'Sending KYC…' : 'Register and send KYC'}
          </button>
        </form>
        <p className="entry-links"><a href={APP_CONFIG.websiteOrigin}>Back to website</a></p>
      </main>
    </div>
  );
}
