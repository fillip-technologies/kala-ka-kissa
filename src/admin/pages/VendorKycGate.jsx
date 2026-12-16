import { useState } from 'react';
import { ADMIN_ENDPOINTS, APP_CONFIG } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { Message } from '../components/Common.jsx';
import { dateLabel, timeLabel } from '../utils/dashboardFormat.js';

export default function VendorKycGate({ account, onUpdated, onLogout }) {
  const kyc = account?.kyc || {};
  const status = account?.kycStatus || 'NOT_SUBMITTED';
  const [editing, setEditing] = useState(status === 'NOT_SUBMITTED' || status === 'REJECTED');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function refreshStatus() {
    setChecking(true);
    setError('');
    setMessage('');
    try {
      const res = await api(ADMIN_ENDPOINTS.ME);
      onUpdated(res.account);
      if (res.account?.kycStatus === 'PENDING') {
        setMessage('Your KYC application is still awaiting Superadmin verification.');
      }
    } catch (err) {
      setError(err.message || 'Could not refresh status.');
    } finally {
      setChecking(false);
    }
  }

  async function submitKyc(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const form = new FormData(event.currentTarget);
    try {
      const res = await api(ADMIN_ENDPOINTS.KYC, 'POST', form);
      onUpdated(res.account);
      setEditing(false);
      setMessage(res.message || 'KYC submitted for Superadmin verification.');
    } catch (err) {
      setError(err.message || 'Could not submit KYC details.');
    } finally {
      setBusy(false);
    }
  }

  const badgeClass =
    status === 'REJECTED'
      ? 'text-bg-danger'
      : status === 'PENDING'
        ? 'text-bg-warning'
        : 'text-bg-secondary';

  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
        <div className="card-header bg-white border-bottom d-flex flex-wrap justify-content-between align-items-center gap-3 py-3 px-4">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className={`badge ${badgeClass} text-uppercase px-2 py-1`}>{status}</span>
            <h1 className="h5 mb-0 fw-bold text-dark">Vendor Verification &amp; KYC Required</h1>
          </div>
          <div className="d-flex gap-2">
            <a href={APP_CONFIG.websiteOrigin} className="btn btn-sm btn-outline-secondary">
              Website
            </a>
            <button type="button" onClick={onLogout} className="btn btn-sm btn-outline-danger">
              Logout
            </button>
          </div>
        </div>

        <div className="card-body p-4">
          <p className="text-secondary mb-3">
            Signed in as <strong>{account.username}</strong> ({account.email}). Full Vendor Panel access
            unlocks after Superadmin verifies your KYC documents.
          </p>

          {status === 'REJECTED' && kyc.adminNote && (
            <div className="alert alert-danger">
              <strong>Previous verification note:</strong> {kyc.adminNote}
            </div>
          )}

          <Message message={message} error={error} />
          <div className="dashboard-kyc mb-3">
            <strong>KKK-KYC-{String(account.id).padStart(4, '0')}</strong>
            <span>{status.replaceAll('_', ' ')}</span>
            {(kyc.submittedAt || kyc.createdAt) && <small>{status === 'NOT_SUBMITTED' ? 'Account created' : 'Submitted'} {dateLabel(kyc.submittedAt || kyc.createdAt)} · {timeLabel(kyc.submittedAt || kyc.createdAt)} IST</small>}
          </div>

          {!editing && status === 'PENDING' ? (
            <div>
              {!message && !error && (
                <div className="alert alert-info mb-3">
                  Your Vendor KYC details have been submitted and are under review by Superadmin.
                </div>
              )}

              <div className="border rounded-3 p-3 bg-light-subtle mb-3">
                <dl className="row g-2 mb-0 small">
                  <dt className="col-sm-4 text-secondary">Full Name</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.fullName || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Company / Shop</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.companyName || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Phone Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.phone || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Aadhar Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.aadharNumber || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">PAN Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.panNumber || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">GST Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.gstNumber || 'N/A'}</dd>
                  <dt className="col-sm-4 text-secondary">Address</dt>
                  <dd className="col-sm-8 mb-0">{kyc.address || '—'}</dd>
                </dl>
              </div>

              {(kyc.aadharImage || kyc.panImage) && (
                <div className="row g-3 mb-4">
                  {kyc.aadharImage && (
                    <div className="col-sm-6">
                      <div className="border rounded-3 p-2 bg-white h-100">
                        <div className="small fw-semibold text-secondary mb-2">Aadhar Card Document</div>
                        <a href={kyc.aadharImage} target="_blank" rel="noreferrer" className="d-block mb-2">
                          <img
                            src={kyc.aadharImage}
                            alt="Uploaded Aadhar card"
                            className="img-fluid rounded border"
                            style={{ maxHeight: 150, objectFit: 'contain', width: '100%' }}
                          />
                        </a>
                        <a href={kyc.aadharImage} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary w-100">
                          View Full Aadhar Image
                        </a>
                      </div>
                    </div>
                  )}
                  {kyc.panImage && (
                    <div className="col-sm-6">
                      <div className="border rounded-3 p-2 bg-white h-100">
                        <div className="small fw-semibold text-secondary mb-2">PAN Card Document</div>
                        <a href={kyc.panImage} target="_blank" rel="noreferrer" className="d-block mb-2">
                          <img
                            src={kyc.panImage}
                            alt="Uploaded PAN card"
                            className="img-fluid rounded border"
                            style={{ maxHeight: 150, objectFit: 'contain', width: '100%' }}
                          />
                        </a>
                        <a href={kyc.panImage} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-secondary w-100">
                          View Full PAN Image
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="d-flex flex-wrap gap-2">
                <button type="button" onClick={refreshStatus} disabled={checking} className="btn btn-primary">
                  {checking ? 'Checking…' : 'Check Approval Status'}
                </button>
                <button type="button" onClick={() => setEditing(true)} className="btn btn-outline-secondary">
                  Edit KYC Details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={submitKyc} className="row g-3">
              <div className="col-md-6">
                <label htmlFor="fullName" className="form-label">Full Name *</label>
                <input id="fullName" name="fullName" className="form-control" defaultValue={kyc.fullName || ''} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="phone" className="form-label">Phone Number *</label>
                <input id="phone" name="phone" type="tel" className="form-control" defaultValue={kyc.phone || ''} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="companyName" className="form-label">Company / Shop Name *</label>
                <input id="companyName" name="companyName" className="form-control" defaultValue={kyc.companyName || ''} required />
              </div>
              <div className="col-md-6">
                <label htmlFor="gstNumber" className="form-label">GST Number (optional)</label>
                <input id="gstNumber" name="gstNumber" className="form-control text-uppercase" defaultValue={kyc.gstNumber || ''} placeholder="15-character GSTIN" />
              </div>
              <div className="col-md-6">
                <label htmlFor="aadharNumber" className="form-label">Aadhar Number (12 digits) *</label>
                <input id="aadharNumber" name="aadharNumber" className="form-control" defaultValue={kyc.aadharNumber || ''} required maxLength={14} />
              </div>
              <div className="col-md-6">
                <label htmlFor="panNumber" className="form-label">PAN Number *</label>
                <input id="panNumber" name="panNumber" className="form-control text-uppercase" defaultValue={kyc.panNumber || ''} required maxLength={10} />
              </div>
              <div className="col-12">
                <label htmlFor="address" className="form-label">Complete Address *</label>
                <textarea id="address" name="address" rows={2} className="form-control" defaultValue={kyc.address || ''} required minLength={5} />
              </div>
              <div className="col-md-6">
                <label htmlFor="aadharImage" className="form-label">Aadhar Card Image *</label>
                {kyc.aadharImage && (
                  <div className="mb-2">
                    <img src={kyc.aadharImage} alt="Aadhar" className="admin-form-image" />
                  </div>
                )}
                <input id="aadharImage" name="aadharImage" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required={!kyc.aadharImage} />
              </div>
              <div className="col-md-6">
                <label htmlFor="panImage" className="form-label">PAN Card Image *</label>
                {kyc.panImage && (
                  <div className="mb-2">
                    <img src={kyc.panImage} alt="PAN" className="admin-form-image" />
                  </div>
                )}
                <input id="panImage" name="panImage" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required={!kyc.panImage} />
              </div>
              <div className="col-12 d-flex gap-2 pt-2">
                <button type="submit" disabled={busy} className="btn btn-primary">
                  {busy ? 'Submitting KYC…' : 'Submit KYC for Verification'}
                </button>
                {status === 'PENDING' && (
                  <button type="button" onClick={() => setEditing(false)} className="btn btn-outline-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
