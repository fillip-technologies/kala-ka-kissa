import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { statusLabel } from '../utils/dashboardFormat.js';
import { useData, Loading, Message, Pagination } from '../components/Common.jsx';
import { usePaged } from '../utils/usePaged.js';

const ROLE_NAME = { buyer: 'Art lover', artist: 'Artist', organiser: 'Organiser', vendor: 'Vendor / Artist' };

function statusBadgeClass(status) {
  if (status === 'APPROVED') return 'text-bg-success';
  if (status === 'REJECTED') return 'text-bg-danger';
  if (status === 'PENDING') return 'text-bg-warning';
  return 'text-bg-secondary';
}

function KycDetailModal({ kyc, notes, setNotes, busy, onReview, onClose }) {
  if (!kyc) return null;
  const noteValue = notes[kyc.adminId] ?? '';
  const hasKycData = Boolean(kyc.fullName || kyc.aadharNumber || kyc.panNumber || kyc.aadharImage || kyc.panImage);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Vendor KYC inspection"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1055,
        backgroundColor: 'rgba(18, 16, 14, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div className="card shadow-lg border-0 w-100" style={{ maxWidth: 820, maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3 px-4">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className={`badge ${statusBadgeClass(kyc.status)}`}>{statusLabel(kyc.status || 'NOT_SUBMITTED')}</span>
            <h2 className="h5 mb-0 fw-bold">
              KYC Verification &amp; Documents — {kyc.fullName || kyc.username || 'Account'}
            </h2>
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="card-body p-4">
          {!hasKycData ? (
            <p className="text-secondary mb-0">This account has not uploaded KYC details or identity documents yet.</p>
          ) : (
            <>
              <div className="border rounded-3 p-3 bg-light-subtle mb-4">
                <dl className="row g-2 mb-0 small">
                  <dt className="col-sm-4 text-secondary">Full Name</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.fullName || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Username / Email</dt>
                  <dd className="col-sm-8 mb-1">@{kyc.username || '—'}, {kyc.email || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Role Requested</dt>
                  <dd className="col-sm-8 mb-1">{ROLE_NAME[kyc.roleRequested] || kyc.roleRequested || 'Vendor'}</dd>
                  <dt className="col-sm-4 text-secondary">Company / Shop Name</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.companyName || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Phone Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.phone || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">Aadhar Number</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.aadharNumber || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">PAN Number</dt>
                  <dd className="col-sm-8 fw-semibold mb-1">{kyc.panNumber || '—'}</dd>
                  <dt className="col-sm-4 text-secondary">GST Number</dt>
                  <dd className="col-sm-8 mb-1">{kyc.gstNumber || 'N/A'}</dd>
                  <dt className="col-sm-4 text-secondary">Complete Address</dt>
                  <dd className="col-sm-8 mb-1">{kyc.address || '—'}</dd>
                  {kyc.adminNote && (
                    <>
                      <dt className="col-sm-4 text-secondary">Previous Verification Note</dt>
                      <dd className="col-sm-8 mb-0">{kyc.adminNote}</dd>
                    </>
                  )}
                </dl>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <div className="fw-semibold small mb-2">Aadhar Card Image</div>
                    {kyc.aadharImage ? (
                      <>
                        <a href={kyc.aadharImage} target="_blank" rel="noreferrer" className="d-block mb-2">
                          <img
                            src={kyc.aadharImage}
                            alt="Aadhar card"
                            className="img-fluid rounded border"
                            style={{ maxHeight: 220, objectFit: 'contain', width: '100%' }}
                          />
                        </a>
                        <a href={kyc.aadharImage} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary w-100">
                          Open Aadhar Image
                        </a>
                      </>
                    ) : (
                      <p className="text-secondary small mb-0">No Aadhar card image uploaded.</p>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="border rounded-3 p-3 h-100">
                    <div className="fw-semibold small mb-2">PAN Card Image</div>
                    {kyc.panImage ? (
                      <>
                        <a href={kyc.panImage} target="_blank" rel="noreferrer" className="d-block mb-2">
                          <img
                            src={kyc.panImage}
                            alt="PAN card"
                            className="img-fluid rounded border"
                            style={{ maxHeight: 220, objectFit: 'contain', width: '100%' }}
                          />
                        </a>
                        <a href={kyc.panImage} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary w-100">
                          Open PAN Image
                        </a>
                      </>
                    ) : (
                      <p className="text-secondary small mb-0">No PAN card image uploaded.</p>
                    )}
                  </div>
                </div>
              </div>

              {kyc.status === 'PENDING' && kyc.adminId ? (
                <div className="border-top pt-3">
                  <label htmlFor="kyc-modal-note" className="form-label small fw-semibold">
                    Verification / rejection note (optional)
                  </label>
                  <input
                    id="kyc-modal-note"
                    type="text"
                    className="form-control mb-3"
                    placeholder="Add review remarks for this vendor..."
                    value={noteValue}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [kyc.adminId]: e.target.value }))}
                  />
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-success"
                      disabled={busy}
                      onClick={() => onReview(kyc.adminId, 'APPROVED', true)}
                    >
                      {busy ? 'Saving…' : 'Approve KYC & Unlock Panel'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      disabled={busy}
                      onClick={() => onReview(kyc.adminId, 'REJECTED', true)}
                    >
                      Reject KYC
                    </button>
                  </div>
                </div>
              ) : (
                <div className="alert alert-light border small mb-0">
                  Current KYC status: <strong>{kyc.status}</strong>. All uploaded details and documents remain visible above for audit reference.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Users() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(['kyc', 'users', 'switches'].includes(searchParams.get('tab')) ? searchParams.get('tab') : 'kyc');
  const [status, setStatus] = useState('');
  const [kycFilter, setKycFilter] = useState(['PENDING', 'APPROVED', 'REJECTED', 'NOT_SUBMITTED'].includes(searchParams.get('kycStatus')) ? searchParams.get('kycStatus') : 'ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [switchNotes, setSwitchNotes] = useState({});
  const [kycNotes, setKycNotes] = useState({});
  const [selectedKyc, setSelectedKyc] = useState(() => searchParams.get('adminId') || null);

  const path = `${ADMIN_ENDPOINTS.USERS}?page=${page}${status ? '&status=' + status : ''}`;
  const { data, loading, error, reload } = useData(path);
  const roleSwitchData = useData(ADMIN_ENDPOINTS.USER_ROLE_REQUESTS);
  const vendorKycData = useData(ADMIN_ENDPOINTS.VENDOR_KYCS);
  const activeKyc = selectedKyc ? vendorKycData.data?.rows?.find(row => String(row.adminId) === String(selectedKyc)) || null : null;
  function setActiveKyc(value) { setSelectedKyc(value?.adminId || null); }

  async function change(id, value) {
    setSaveError('');
    setMessage('');
    try {
      const result = await api(endpoint(ADMIN_ENDPOINTS.USERS_BY_ID_STATUS, { id }), 'POST', { status: value });
      setMessage(result.message);
      reload();
      vendorKycData.reload();
      roleSwitchData.reload();
    } catch (err) {
      setSaveError(err.message);
    }
  }

  async function reviewSwitch(userId, nextStatus) {
    setBusy(true);
    setSaveError('');
    setMessage('');
    try {
      const result = await api(
        endpoint(ADMIN_ENDPOINTS.USER_ROLE_REQUEST_REVIEW, { id: userId }),
        'POST',
        { status: nextStatus, adminNote: switchNotes[userId] || '' },
      );
      setMessage(result.message);
      roleSwitchData.reload();
      reload();
      vendorKycData.reload();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function reviewKyc(adminId, nextStatus, closeAfter = false) {
    setBusy(true);
    setSaveError('');
    setMessage('');
    try {
      const result = await api(
        endpoint(ADMIN_ENDPOINTS.VENDOR_KYC_REVIEW, { id: adminId }),
        'POST',
        { status: nextStatus, adminNote: kycNotes[adminId] || '' },
      );
      setMessage(result.message);
      if (closeAfter) setActiveKyc(null);
      vendorKycData.reload();
      roleSwitchData.reload();
      reload();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const allKycs = vendorKycData.data?.rows || [];
  const allSwitches = roleSwitchData.data?.rows || [];
  const pendingKycCount = allKycs.filter((row) => row.status === 'PENDING').length;
  const pendingSwitchCount = allSwitches.filter((row) => row.status === 'PENDING').length;

  const query = search.trim().toLowerCase();
  const filteredKycs = allKycs.filter((row) => {
    if (kycFilter !== 'ALL' && (row.status || 'NOT_SUBMITTED') !== kycFilter) return false;
    if (!query) return true;
    return [row.fullName, row.username, row.email, row.companyName, row.phone, row.aadharNumber, row.panNumber]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(query));
  });
  const pagedKycs = usePaged(filteredKycs, 10, `${kycFilter} ${query}`);
  const pagedSwitches = usePaged(allSwitches);

  if (!data) return <Loading loading={loading} error={error} />;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
        <div>
          <h1 className="admin-title mb-1">Users &amp; KYC Verification</h1>
          <p className="text-secondary small mb-0">
            Verify Vendor, Artist &amp; Organiser KYC documents, inspect uploaded IDs, and manage registered accounts.
          </p>
        </div>
      </div>

      <Message message={message} error={saveError} />

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'kyc' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('kyc')}
          >
            Vendor &amp; Artist KYC
            {pendingKycCount > 0 && <span className="badge text-bg-warning ms-2">{pendingKycCount}</span>}
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'users' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('users')}
          >
            All Registered Users
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'switches' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('switches')}
          >
            Profile Switches
            {pendingSwitchCount > 0 && <span className="badge text-bg-warning ms-2">{pendingSwitchCount}</span>}
          </button>
        </li>
      </ul>

      {tab === 'kyc' && (
        <div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div className="btn-group btn-group-sm" role="group" aria-label="Filter KYC status">
              {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'NOT_SUBMITTED'].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`btn ${kycFilter === item ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setKycFilter(item)}
                >
                  {item === 'ALL' ? 'All' : statusLabel(item)}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="form-control form-control-sm"
              style={{ maxWidth: 280 }}
              placeholder="Search name, email, phone, PAN…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {!vendorKycData.data ? (
            <Loading loading={vendorKycData.loading} error={vendorKycData.error} />
          ) : (
            <div className="card">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Vendor / Account</th>
                      <th>Business &amp; Contact</th>
                      <th>Aadhar &amp; PAN</th>
                      <th>Documents</th>
                      <th>Status</th>
                      <th style={{ minWidth: 230 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedKycs.rows.map((kycRow) => (
                      <tr key={kycRow.adminId}>
                        <td>
                          <div className="fw-semibold">{kycRow.fullName || kycRow.username}</div>
                          <div className="small text-secondary">@{kycRow.username}, {kycRow.email}</div>
                          <span className="badge text-bg-light mt-1">
                            {ROLE_NAME[kycRow.roleRequested] || kycRow.roleRequested || 'Vendor'}
                          </span>
                        </td>
                        <td className="small">
                          <div className="fw-semibold">{kycRow.companyName || '—'}</div>
                          <div>Phone: {kycRow.phone || '—'}</div>
                          {kycRow.gstNumber && <div>GST: {kycRow.gstNumber}</div>}
                          <div className="text-secondary">{kycRow.address || ''}</div>
                        </td>
                        <td className="small">
                          <div>Aadhar: <strong>{kycRow.aadharNumber || '—'}</strong></div>
                          <div>PAN: <strong>{kycRow.panNumber || '—'}</strong></div>
                        </td>
                        <td>
                          <div className="d-flex flex-column gap-1 small">
                            {kycRow.aadharImage ? (
                              <a href={kycRow.aadharImage} target="_blank" rel="noreferrer">
                                View Aadhar Card
                              </a>
                            ) : (
                              <span className="text-secondary">No Aadhar uploaded</span>
                            )}
                            {kycRow.panImage ? (
                              <a href={kycRow.panImage} target="_blank" rel="noreferrer">
                                View PAN Card
                              </a>
                            ) : (
                              <span className="text-secondary">No PAN uploaded</span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${statusBadgeClass(kycRow.status)}`}>
                            {statusLabel(kycRow.status || 'NOT_SUBMITTED')}
                          </span>
                          {kycRow.adminNote && (
                            <div className="small text-secondary mt-1">Note: {kycRow.adminNote}</div>
                          )}
                        </td>
                        <td>
                          <div className="d-flex flex-column gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => setActiveKyc(kycRow)}
                            >
                              View KYC &amp; Documents
                            </button>
                            {kycRow.status === 'PENDING' && (
                              <>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="Optional verification note"
                                  value={kycNotes[kycRow.adminId] || ''}
                                  onChange={(e) =>
                                    setKycNotes((prev) => ({ ...prev, [kycRow.adminId]: e.target.value }))
                                  }
                                />
                                <div className="d-flex gap-2">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-success"
                                    disabled={busy}
                                    onClick={() => reviewKyc(kycRow.adminId, 'APPROVED')}
                                  >
                                    Approve KYC
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    disabled={busy}
                                    onClick={() => reviewKyc(kycRow.adminId, 'REJECTED')}
                                  >
                                    Reject
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!filteredKycs.length && (
                      <tr>
                        <td colSpan="6" className="text-center text-secondary py-4">
                          No vendor KYC applications match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination {...pagedKycs.pager} />
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div>
          <label className="mb-3">
            Filter by status
            <select
              className="form-select w-auto"
              value={status}
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </label>
          <div className="card">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>KYC &amp; Documents</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((user) => {
                    const kyc = user.kyc;
                    return (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.phone || '—'}</td>
                        <td>{user.role || 'buyer'}</td>
                        <td>
                          <select
                            className="form-select form-select-sm w-auto"
                            value={user.status}
                            aria-label={`Status for ${user.name}`}
                            onChange={(event) => change(user.id, event.target.value)}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="APPROVED">APPROVED</option>
                            <option value="REJECTED">REJECTED</option>
                          </select>
                        </td>
                        <td>
                          {kyc ? (
                            <div className="d-flex flex-wrap align-items-center gap-2">
                              <span className={`badge ${statusBadgeClass(kyc.status)}`}>
                                KYC: {kyc.status}
                              </span>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => setActiveKyc(kyc)}
                              >
                                View KYC &amp; Documents
                              </button>
                              {kyc.status === 'PENDING' && kyc.adminId && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success"
                                  disabled={busy}
                                  onClick={() => reviewKyc(kyc.adminId, 'APPROVED')}
                                >
                                  Approve KYC
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="small text-secondary">No KYC submitted</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {!data.rows.length && (
                    <tr>
                      <td colSpan="7" className="text-center text-secondary py-4">
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination page={data.page} total={data.total} onPage={setPage} />
        </div>
      )}

      {tab === 'switches' && (
        <div>
          {!roleSwitchData.data ? (
            <Loading loading={roleSwitchData.loading} error={roleSwitchData.error} />
          ) : (
            <div className="card">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Requested Profile</th>
                      <th>Details &amp; Phone</th>
                      <th>Status</th>
                      <th style={{ minWidth: 230 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedSwitches.rows.map((reqRow) => (
                      <tr key={reqRow.userId}>
                        <td>
                          <div className="fw-semibold">{reqRow.userName}</div>
                          <div className="small text-secondary">{reqRow.userEmail}</div>
                        </td>
                        <td>
                          <span className="badge text-bg-light">
                            {ROLE_NAME[reqRow.currentRole] || reqRow.currentRole} to{' '}
                            {ROLE_NAME[reqRow.requestedRole] || reqRow.requestedRole}
                          </span>
                        </td>
                        <td className="small">
                          <div>{reqRow.note}</div>
                          {reqRow.phone && <div className="text-secondary mt-1">Phone: {reqRow.phone}</div>}
                        </td>
                        <td>
                          <span className={`badge ${statusBadgeClass(reqRow.status)}`}>{statusLabel(reqRow.status)}</span>
                        </td>
                        <td>
                          {reqRow.status === 'PENDING' ? (
                            <div className="d-flex flex-column gap-2">
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Optional admin note"
                                value={switchNotes[reqRow.userId] || ''}
                                onChange={(e) =>
                                  setSwitchNotes((prev) => ({ ...prev, [reqRow.userId]: e.target.value }))
                                }
                              />
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success"
                                  disabled={busy}
                                  onClick={() => reviewSwitch(reqRow.userId, 'APPROVED')}
                                >
                                  Approve Switch
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  disabled={busy}
                                  onClick={() => reviewSwitch(reqRow.userId, 'REJECTED')}
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="small text-secondary">Reviewed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                    {!allSwitches.length && (
                      <tr>
                        <td colSpan="5" className="text-center text-secondary py-4">
                          No profile switch requests yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination {...pagedSwitches.pager} />
            </div>
          )}
        </div>
      )}

      <KycDetailModal
        kyc={activeKyc}
        notes={kycNotes}
        setNotes={setKycNotes}
        busy={busy}
        onReview={reviewKyc}
        onClose={() => setActiveKyc(null)}
      />
    </>
  );
}
