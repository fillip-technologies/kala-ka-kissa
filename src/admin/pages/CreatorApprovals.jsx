import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ADMIN_ENDPOINTS, APP_CONFIG, endpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { statusLabel } from '../utils/dashboardFormat.js';
import { Loading, Message, Pagination, useData } from '../components/Common.jsx';
import { usePaged } from '../utils/usePaged.js';

const KIND_LABELS = {
  artist_profile: 'Artist Profile',
  artist_story: 'Stories of Artists',
  podcast: 'Street Podcast',
  event: 'Exhibition & Event',
};

const STATUS_BADGE = {
  PENDING: 'bg-warning-subtle text-warning-emphasis',
  APPROVED: 'bg-success-subtle text-success-emphasis',
  REJECTED: 'bg-danger-subtle text-danger-emphasis',
};

const list = (...values) => values.filter(Boolean).join(', ');
function payloadSummary(row) {
  const p = row.payload || {};
  if (row.kind === 'artist_profile') {
    return list(p.work_type, p.artForm, p.district_name, p.state_name);
  }
  if (row.kind === 'artist_story') {
    return list(p.kind, `artist ${p.artistName || `#${p.artist_id}`}`, p.art_form, p.from_date);
  }
  if (row.kind === 'podcast') {
    return list(p.number && `Episode ${p.number}`, p.category, p.guestName && `guest ${p.guestName}`, p.duration);
  }
  if (row.kind === 'event') {
    return list(p.type, p.startDate, p.venue, p.city, p.bookingEnabled ? `tickets ₹${p.ticketPrice} (${p.stock} seats)` : p.price);
  }
  return '';
}

function previewImage(row) {
  const p = row.payload || {};
  return p.cover || p.thumbnail || p.portrait || p.image_one || '';
}

export default function CreatorApprovals() {
  const [searchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(['PENDING', 'APPROVED', 'REJECTED'].includes(searchParams.get('status')) ? searchParams.get('status') : 'PENDING');
  const [kindFilter, setKindFilter] = useState('');
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const queryString =
    ADMIN_ENDPOINTS.CREATOR_SUBMISSIONS +
    `?status=${encodeURIComponent(statusFilter)}&kind=${encodeURIComponent(kindFilter)}`;

  const { data, loading, error, reload } = useData(queryString);
  const paged = usePaged(data?.rows || [], 10, queryString);

  async function review(row, nextStatus) {
    setBusyId(row.id);
    setMessage('');
    setActionError('');
    try {
      const res = await api(endpoint(ADMIN_ENDPOINTS.CREATOR_SUBMISSION_REVIEW, { id: row.id }), 'POST', {
        status: nextStatus,
        adminNote: notes[row.id] || '',
      });
      setMessage(res.message || 'Review saved.');
      reload();
    } catch (err) {
      setActionError(err.message || 'Failed to save review.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-0">Artist content</h1>
          <p className="text-secondary small mb-0 mt-1">
            Profiles, stories, podcasts and events sent in by artists and organisers. Nothing goes live until you publish it.
          </p>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-3 mb-3">
        <select
          aria-label="Filter by status"
          className="form-select w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending approval</option>
          <option value="APPROVED">Approved &amp; Published</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          aria-label="Filter by module"
          className="form-select w-auto"
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value)}
        >
          <option value="">All modules</option>
          <option value="artist_profile">Artist Profiles</option>
          <option value="artist_story">Stories of Artists</option>
          <option value="podcast">Street Podcasts</option>
          <option value="event">Exhibitions &amp; Events</option>
        </select>
      </div>

      <Message message={message} error={actionError} />

      {!data ? (
        <Loading loading={loading} error={error} />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Submission</th>
                  <th>Sent by</th>
                  <th>Content</th>
                  <th>Status</th>
                  <th style={{ minWidth: 260 }}>Decision</th>
                </tr>
              </thead>
              <tbody>
                {paged.rows.map((row) => {
                  const thumb = previewImage(row);
                  return (
                    <tr key={row.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {thumb && (
                            <img
                              src={thumb}
                              alt=""
                              style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
                            />
                          )}
                          <div>
                            <div className="small text-secondary">{row.reference}</div>
                            <div className="fw-semibold">{row.title}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="fw-medium">{row.userName}</div>
                        <div className="small text-secondary">{row.userEmail}</div>
                        <span className="badge text-bg-light text-capitalize mt-1">{row.userRole}</span>
                      </td>
                      <td>
                        <span className="badge text-bg-secondary mb-1">
                          {KIND_LABELS[row.kind] || row.kind}
                        </span>
                        <div className="small text-secondary">{payloadSummary(row)}</div>
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[row.status] || 'text-bg-light'}`}>
                          {statusLabel(row.status)}
                        </span>
                        {row.adminNote && (
                          <div className="small text-secondary mt-1">Note: {row.adminNote}</div>
                        )}
                      </td>
                      <td>
                        {row.status === 'PENDING' ? (
                          <div className="d-flex flex-column gap-2">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Optional feedback / approval note"
                              value={notes[row.id] || ''}
                              onChange={(e) => setNotes((n) => ({ ...n, [row.id]: e.target.value }))}
                            />
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                disabled={busyId === row.id}
                                onClick={() => review(row, 'APPROVED')}
                              >
                                Approve &amp; Publish
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busyId === row.id}
                                onClick={() => review(row, 'REJECTED')}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ) : row.status === 'APPROVED' && row.publicPath ? (
                          <a
                            href={`${APP_CONFIG.websiteOrigin}${row.publicPath}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm btn-outline-primary"
                          >
                            View on Website
                          </a>
                        ) : (
                          <span className="small text-secondary">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!data.rows.length && (
                  <tr>
                    <td colSpan="5" className="text-center text-secondary py-5">
                      No submissions match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination {...paged.pager} />
        </div>
      )}
    </>
  );
}
