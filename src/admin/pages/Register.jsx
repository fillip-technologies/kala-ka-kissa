import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_ENDPOINTS, APP_CONFIG } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { Message } from '../components/Common.jsx';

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
    <div className="container py-5" style={{ maxWidth: 740 }}>
      <div className="card shadow-sm">
        <div className="card-header bg-white py-3">
          <h1 className="h4 mb-1">Vendor / Artist / Organiser Registration &amp; KYC</h1>
          <p className="text-secondary small mb-0">
            Complete full business &amp; KYC verification details. Your panel unlocks after Superadmin approval.
          </p>
        </div>
        <div className="card-body p-4">
          <Message error={error} />
          <form onSubmit={submit} className="row g-3">
            <div className="col-md-4">
              <label htmlFor="username" className="form-label">Username *</label>
              <input id="username" name="username" className="form-control" required minLength={3} maxLength={40} />
            </div>
            <div className="col-md-4">
              <label htmlFor="email" className="form-label">Email *</label>
              <input id="email" name="email" type="email" className="form-control" required />
            </div>
            <div className="col-md-4">
              <label htmlFor="password" className="form-label">Password *</label>
              <input id="password" name="password" type="password" className="form-control" required minLength={8} placeholder="8+ chars & number" />
            </div>

            <div className="col-md-6">
              <label htmlFor="fullName" className="form-label">Full Name *</label>
              <input id="fullName" name="fullName" className="form-control" required />
            </div>
            <div className="col-md-6">
              <label htmlFor="phone" className="form-label">Phone Number *</label>
              <input id="phone" name="phone" type="tel" className="form-control" required placeholder="10–15 digit phone" />
            </div>

            <div className="col-md-6">
              <label htmlFor="companyName" className="form-label">Company / Shop Name *</label>
              <input id="companyName" name="companyName" className="form-control" required />
            </div>
            <div className="col-md-6">
              <label htmlFor="gstNumber" className="form-label">GST Number (optional)</label>
              <input id="gstNumber" name="gstNumber" className="form-control" placeholder="15-character GSTIN" />
            </div>

            <div className="col-md-6">
              <label htmlFor="aadharNumber" className="form-label">Aadhar Number (12 digits) *</label>
              <input id="aadharNumber" name="aadharNumber" className="form-control" required maxLength={14} placeholder="123456789012" />
            </div>
            <div className="col-md-6">
              <label htmlFor="panNumber" className="form-label">PAN Number *</label>
              <input id="panNumber" name="panNumber" className="form-control text-uppercase" required maxLength={10} placeholder="ABCDE1234F" />
            </div>

            <div className="col-12">
              <label htmlFor="address" className="form-label">Complete Address *</label>
              <textarea id="address" name="address" rows={2} className="form-control" required minLength={5} />
            </div>

            <div className="col-md-6">
              <label htmlFor="aadharImage" className="form-label">Aadhar Card Image (PNG/JPG/WebP) *</label>
              <input id="aadharImage" name="aadharImage" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required />
            </div>
            <div className="col-md-6">
              <label htmlFor="panImage" className="form-label">PAN Card Image (PNG/JPG/WebP) *</label>
              <input id="panImage" name="panImage" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required />
            </div>

            <div className="col-12 d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2">
              <Link to="/login" className="text-decoration-none">← Back to Admin / Vendor Login</Link>
              <button className="btn btn-primary px-4" disabled={busy}>
                {busy ? 'Submitting KYC…' : 'Register & Submit KYC'}
              </button>
            </div>
          </form>
          <a href={APP_CONFIG.websiteOrigin} className="d-block mt-3 text-center small text-secondary">
            Back to website
          </a>
        </div>
      </div>
    </div>
  );
}
