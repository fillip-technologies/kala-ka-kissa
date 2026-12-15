import { ADMIN_ENDPOINTS, endpoint, resourceEndpoint, adminApiUrl } from '../shared/apiEndpoints.js';
// Beginner guide: useData reads JSON; api sends a form; reload refreshes the table.
import { useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData, Loading, Message, ImagePreview, Pagination } from '../components/Common.jsx';

const INBOX_STATUS_META = {
  PENDING: { label: 'Pending', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  NEW: { label: 'New', tone: 'info' },
  READ: { label: 'In progress', tone: 'warning' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
};

const INBOX_META = {
  submissions: {
    title: 'Opportunity Submissions',
    subtitle: 'Publicly submitted opportunities awaiting review before publishing.',
    empty: 'No opportunity submissions received yet.',
  },
  applications: {
    title: 'Opportunity Applications',
    subtitle: 'Artist applications submitted through Kala Ka Kissa open calls.',
    empty: 'No opportunity applications received yet.',
  },
};

function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function siteSubtitle(section, row) {
  if (section === 'opportunities') {
    return [row.organiser, row.type, row.mode, row.location, row.deadline ? `Deadline ${row.deadline}` : '']
      .filter(Boolean)
      .join(' · ');
  }
  if (section === 'events') {
    return [row.type, row.venue, row.city, row.startDate].filter(Boolean).join(' · ');
  }
  if (section === 'podcasts') {
    return [row.category, row.guestName, row.duration, row.publishedAt].filter(Boolean).join(' · ');
  }
  if (section === 'news') {
    return [row.category, row.readTime, row.publishedAt].filter(Boolean).join(' · ');
  }
  return '';
}

export function SiteList({ sectionOverride }) {
  const { section: paramSection } = useParams();
  const section = sectionOverride || paramSection;
  const { account } = useOutletContext() || {};
  const isSuperadmin = account?.role === 'superadmin';
  const [query, setQuery] = useSearchParams();
  const { data, loading, error, reload } = useData(
    resourceEndpoint('site', section) + '?page=' + (query.get('page') || 1),
  );
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  async function action(row, type) {
    if (type === 'delete' && !window.confirm(`Delete ${row.title}?`)) return;
    setBusy(true);
    setActionError('');
    try {
      await api(resourceEndpoint('site', section, type, { id: row.id }), 'POST');
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <Loading loading={loading} error={error} />;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-0">{data.config.label}</h1>
        </div>
        <Link className="btn btn-primary" to={`/site/${section}/edit/new`}>
          + Add new
        </Link>
      </div>
      <Message error={actionError} />
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: 76 }}>ID</th>
                <th style={{ width: 92 }}>Image</th>
                <th>Title</th>
                <th style={{ width: 120 }}>Published</th>
                <th style={{ width: 90 }}>Order</th>
                <th className="text-end" style={{ width: 250 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => {
                const subtitle = siteSubtitle(section, row);
                return (
                  <tr key={row.id}>
                    <td className="admin-table-id">#{row.id}</td>
                    <td>
                      <ImagePreview src={row.cover || row.thumbnail} label={row.title} />
                    </td>
                    <td>
                      <div className="fw-semibold">{row.title}</div>
                      {subtitle && <div className="small text-secondary mt-1">{subtitle}</div>}
                      {row.vendorOwnerName && (
                        <div className="small text-secondary mt-1">Submitted by: {row.vendorOwnerName}</div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`admin-status-pill ${row.active ? 'admin-status-pill--success' : 'admin-status-pill--muted'}`}
                      >
                        {row.active ? 'Published' : 'Pending Approval'}
                      </span>
                    </td>
                    <td className="text-secondary fw-medium">{row.sortOrder}</td>
                    <td className="admin-table-actions text-end">
                      <div className="d-inline-flex align-items-center gap-2">
                        <Link
                          className="btn btn-sm btn-outline-primary"
                          to={`/site/${section}/edit/${row.id}`}
                        >
                          Edit
                        </Link>
                        {isSuperadmin && (
                          <button
                            type="button"
                            disabled={busy}
                            className={`btn btn-sm ${row.active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => action(row, 'toggle')}
                          >
                            {row.active ? 'Unpublish' : 'Approve & Publish'}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => action(row, 'delete')}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!data.rows.length && (
                <tr>
                  <td colSpan={6} className="text-center text-secondary py-5">
                    No content yet. Add a record to show it on the website.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={data.page}
          total={data.total}
          onPage={(page) => setQuery({ page: String(page) })}
        />
      </div>
    </>
  );
}
export function SectionEditor() {
  const {
    data,
    loading,
    error
  } = useData(ADMIN_ENDPOINTS.SITE_SECTIONS);
  const [message, setMessage] = useState(''),
    [saveError, setSaveError] = useState(''),
    [busy, setBusy] = useState(false);
  async function save(event, key) {
    event.preventDefault();
    setBusy(true);
    setSaveError('');
    setMessage('');
    try {
      const content = JSON.parse(new FormData(event.currentTarget).get('content'));
      const result = await api(endpoint(ADMIN_ENDPOINTS.SITE_SECTIONS_BY_KEY, { key: key }), 'POST', {
        content
      });
      setMessage(result.message);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setBusy(false);
    }
  }
  if (!data) return <Loading loading={loading} error={error} />;
  return <><h1 className="admin-title">Website sections & navigation</h1><p>Edit text and image paths below. Keep field names and JSON structure. The public layout and CSS stay the same. Uploaded images can be reused through their /uploads/ path.</p><Message message={message} error={saveError} />
    {data.rows.map(row => <form key={row.key} className="card card-body mb-3" onSubmit={event => save(event, row.key)}><h2 className="h5">{row.label}</h2><textarea aria-label={row.label} name="content" className="form-control font-monospace" rows={12} defaultValue={JSON.stringify(row.content, null, 2)} /><button disabled={busy} className="btn btn-primary align-self-start mt-3">Save section</button></form>)}
  </>;
}
function StatusPill({ status }) {
  const meta = INBOX_STATUS_META[status] || { label: status, tone: 'muted' };
  return <span className={`admin-status-pill admin-status-pill--${meta.tone}`}>{meta.label}</span>;
}

function CollapsibleText({ text, limit = 220 }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;
  return (
    <div className="admin-inbox-note">
      {open || !long ? text : `${text.slice(0, limit).trimEnd()}…`}
      {long && (
        <button
          type="button"
          className="btn btn-link btn-sm p-0 ms-1 align-baseline"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

function ReviewActions({ kind, currentStatus, busy, onReview }) {
  const statuses = kind === 'enquiries' ? ['NEW', 'READ', 'RESOLVED'] : ['PENDING', 'APPROVED', 'REJECTED'];
  const actionable = statuses.filter((status) => status !== currentStatus);
  const buttonStyle = (status) => {
    if (status === 'APPROVED' || status === 'RESOLVED') {
      return currentStatus === 'PENDING' || currentStatus === 'NEW' ? 'btn-success' : 'btn-outline-success';
    }
    if (status === 'REJECTED') return 'btn-outline-danger';
    return 'btn-outline-secondary';
  };
  const buttonLabel = (status) => {
    if (status === 'APPROVED' && kind === 'submissions') return 'Approve & publish';
    if (status === 'APPROVED') return 'Approve';
    if (status === 'REJECTED') return 'Reject';
    if (status === 'PENDING') return 'Mark pending';
    return INBOX_STATUS_META[status]?.label || status;
  };
  return (
    <div className="d-flex flex-wrap gap-2">
      {actionable.map((status) => (
        <button
          key={status}
          type="button"
          disabled={busy}
          className={`btn btn-sm ${buttonStyle(status)}`}
          onClick={() => onReview(status)}
        >
          {buttonLabel(status)}
        </button>
      ))}
    </div>
  );
}

function SubmissionCard({ row, busy, onReview }) {
  const payload = row.payload || {};
  const disciplines = Array.isArray(payload.disciplines) ? payload.disciplines : [];
  const lists = [
    ['What you get', payload.whatYouGet],
    ['Who can apply', payload.whoCanApply],
    ['Application steps', payload.steps],
    ['Keep ready', payload.keepReady],
  ].filter(([, items]) => Array.isArray(items) && items.length > 0);
  const isPending = row.status === 'PENDING';

  return (
    <article className={`card admin-inbox-card mb-3 ${isPending ? 'admin-inbox-card--pending' : ''}`}>
      <div className="card-header d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h2 className="h5 mb-0">{payload.title || row.reference}</h2>
            {payload.type && <span className="admin-chip">{payload.type}</span>}
            {payload.mode && <span className="admin-chip">{payload.mode}</span>}
          </div>
          <div className="small text-secondary">
            <span className="font-monospace">{row.reference}</span>
            {payload.organiser ? ` · ${payload.organiser}` : ''}
          </div>
        </div>
        <div className="d-flex flex-column align-items-sm-end">
          <StatusPill status={row.status} />
          <div className="small text-secondary mt-1">{formatDateTime(row.createdAt)}</div>
        </div>
      </div>

      <div className="card-body">
        <div className="d-flex flex-wrap align-items-start gap-3 mb-3">
          {payload.cover && (
            <ImagePreview
              src={payload.cover}
              label={payload.title || row.reference}
              className="admin-preview-cover"
            />
          )}
          <div className="admin-inbox-grid">
            <div className="admin-inbox-field">
              <div className="admin-inbox-field-label">Organiser</div>
              <div className="admin-inbox-field-value">{payload.organiser || '—'}</div>
            </div>
            <div className="admin-inbox-field">
              <div className="admin-inbox-field-label">Deadline</div>
              <div className="admin-inbox-field-value">{payload.deadline || '—'}</div>
            </div>
            <div className="admin-inbox-field">
              <div className="admin-inbox-field-label">Location</div>
              <div className="admin-inbox-field-value">{payload.location || '—'}</div>
            </div>
            <div className="admin-inbox-field">
              <div className="admin-inbox-field-label">Reward / Grant</div>
              <div className="admin-inbox-field-value">{payload.reward || '—'}</div>
            </div>
            {payload.dates && (
              <div className="admin-inbox-field">
                <div className="admin-inbox-field-label">Program Dates</div>
                <div className="admin-inbox-field-value">{payload.dates}</div>
              </div>
            )}
            <div className="admin-inbox-field">
              <div className="admin-inbox-field-label">Apply Via</div>
              <div className="admin-inbox-field-value">
                {payload.applyVia === 'external' ? 'External link' : 'Kala Ka Kissa form'}
                {payload.applyLink && (
                  <div>
                    <a href={payload.applyLink} target="_blank" rel="noreferrer" className="small">
                      Open link ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {disciplines.length > 0 && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span className="small fw-semibold text-secondary">Disciplines:</span>
            {disciplines.map((item) => (
              <span key={item} className="admin-chip">
                {item}
              </span>
            ))}
          </div>
        )}

        {payload.description && (
          <div className="mb-3">
            <div className="admin-inbox-field-label">Description</div>
            <CollapsibleText text={payload.description} />
          </div>
        )}

        {payload.about && payload.about !== payload.description && (
          <div className="mb-3">
            <div className="admin-inbox-field-label">About Opportunity</div>
            <CollapsibleText text={payload.about} />
          </div>
        )}

        {payload.eligibility && (
          <div className="mb-3">
            <div className="admin-inbox-field-label">Eligibility</div>
            <CollapsibleText text={payload.eligibility} />
          </div>
        )}

        {lists.length > 0 && (
          <div className="admin-inbox-grid mb-3">
            {lists.map(([label, items]) => (
              <div key={label} className="admin-inbox-field">
                <div className="admin-inbox-field-label">{label}</div>
                <ul className="mb-0 ps-3 small text-secondary">
                  {items.map((item, index) => (
                    <li key={index}>{String(item)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        <div className="d-flex flex-wrap align-items-center gap-3 pt-2 border-top small">
          {payload.contact && <span className="fw-medium">Contact: {payload.contact}</span>}
          {payload.email && (
            <a href={`mailto:${payload.email}`} className="text-decoration-none">
              ✉ {payload.email}
            </a>
          )}
          {payload.phone && (
            <a href={`tel:${String(payload.phone).replace(/\s/g, '')}`} className="text-decoration-none">
              ☎ {payload.phone}
            </a>
          )}
          {payload.website && (
            <a href={payload.website} target="_blank" rel="noreferrer" className="text-decoration-none">
              Website ↗
            </a>
          )}
          {payload.consent !== undefined && (
            <span className={payload.consent ? 'text-success' : 'text-danger'}>
              {payload.consent ? '✓ Consent given' : '✗ No consent'}
            </span>
          )}
        </div>
      </div>

      <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2">
          {payload.email && (
            <a className="btn btn-sm btn-outline-primary" href={`mailto:${payload.email}`}>
              Email organiser
            </a>
          )}
          {payload.email && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => navigator.clipboard?.writeText(payload.email)}
            >
              Copy email
            </button>
          )}
        </div>
        <ReviewActions
          kind="submissions"
          currentStatus={row.status}
          busy={busy}
          onReview={(status) => onReview(row.id, status)}
        />
      </div>
    </article>
  );
}

function ApplicationCard({ row, busy, onReview }) {
  const isPending = row.status === 'PENDING';
  return (
    <article className={`card admin-inbox-card mb-3 ${isPending ? 'admin-inbox-card--pending' : ''}`}>
      <div className="card-header d-flex flex-wrap justify-content-between align-items-start gap-2">
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h2 className="h5 mb-0">{row.name || row.reference}</h2>
            {row.discipline && <span className="admin-chip">{row.discipline}</span>}
            {row.city && <span className="admin-chip">{row.city}</span>}
          </div>
          <div className="small text-secondary">
            <span className="font-monospace">{row.reference}</span>
            {row.opportunityId ? ` · Opportunity #${row.opportunityId}` : ''}
          </div>
        </div>
        <div className="d-flex flex-column align-items-sm-end">
          <StatusPill status={row.status} />
          <div className="small text-secondary mt-1">{formatDateTime(row.createdAt)}</div>
        </div>
      </div>

      <div className="card-body">
        <div className="admin-inbox-grid mb-3">
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">Email</div>
            <div className="admin-inbox-field-value">
              {row.email ? (
                <a href={`mailto:${row.email}`} className="text-decoration-none">
                  {row.email}
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">Phone</div>
            <div className="admin-inbox-field-value">
              {row.phone ? (
                <a href={`tel:${String(row.phone).replace(/\s/g, '')}`} className="text-decoration-none">
                  {row.phone}
                </a>
              ) : (
                '—'
              )}
            </div>
          </div>
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">City</div>
            <div className="admin-inbox-field-value">{row.city || '—'}</div>
          </div>
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">Art Form</div>
            <div className="admin-inbox-field-value">{row.discipline || '—'}</div>
          </div>
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">Opportunity</div>
            <div className="admin-inbox-field-value">
              {row.opportunityId ? `#${row.opportunityId}` : '—'}
            </div>
          </div>
          <div className="admin-inbox-field">
            <div className="admin-inbox-field-label">Consent</div>
            <div className={`admin-inbox-field-value ${row.consent ? 'text-success' : 'text-danger'}`}>
              {row.consent ? '✓ Agreed to be contacted' : '✗ No consent'}
            </div>
          </div>
        </div>

        {row.note && (
          <div className="mb-3">
            <div className="admin-inbox-field-label">Applicant Note</div>
            <CollapsibleText text={row.note} />
          </div>
        )}

        {(row.portfolio || row.sample) && (
          <div className="d-flex flex-wrap gap-2">
            {row.portfolio && (
              <a
                href={row.portfolio}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-outline-primary"
              >
                View portfolio ↗
              </a>
            )}
            {row.sample && (
              <a
                href={adminApiUrl(endpoint(ADMIN_ENDPOINTS.SITE_APPLICATIONS_BY_ID_SAMPLE, { id: row.id }))}
                className="btn btn-sm btn-outline-secondary"
              >
                Download private work sample
              </a>
            )}
          </div>
        )}
      </div>

      <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2">
          {row.email && (
            <a className="btn btn-sm btn-outline-primary" href={`mailto:${row.email}`}>
              Email applicant
            </a>
          )}
          {row.phone && (
            <a className="btn btn-sm btn-outline-secondary" href={`tel:${String(row.phone).replace(/\s/g, '')}`}>
              Call
            </a>
          )}
          {row.email && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => navigator.clipboard?.writeText(row.email)}
            >
              Copy email
            </button>
          )}
        </div>
        <ReviewActions
          kind="applications"
          currentStatus={row.status}
          busy={busy}
          onReview={(status) => onReview(row.id, status)}
        />
      </div>
    </article>
  );
}

export function SiteInbox() {
  const { kind } = useParams();
  const [query, setQuery] = useSearchParams();
  const { data, loading, error, reload } = useData(
    resourceEndpoint('inbox', kind) + '?page=' + (query.get('page') || 1),
  );
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);

  async function review(id, status) {
    setBusy(true);
    setActionError('');
    setMessage('');
    try {
      await api(resourceEndpoint('inbox', kind, 'review', { id }), 'POST', { status });
      const label = (INBOX_STATUS_META[status]?.label || status).toLowerCase();
      setMessage(`Record #${id} marked as ${label}.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const meta = INBOX_META[kind] || {
    title: kind,
    subtitle: 'Submitted records awaiting review.',
    empty: 'No submissions received yet.',
  };

  if (!data) return <Loading loading={loading} error={error} />;

  const statusTabs = kind === 'enquiries' ? ['NEW', 'READ', 'RESOLVED'] : ['PENDING', 'APPROVED', 'REJECTED'];
  const counts = data.rows.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] || 0) + 1;
    return acc;
  }, {});
  const term = search.trim().toLowerCase();
  const visibleRows = data.rows.filter((row) => {
    if (statusFilter && row.status !== statusFilter) return false;
    if (!term) return true;
    const payload = row.payload || {};
    const haystack = [
      row.reference,
      row.name,
      row.email,
      row.city,
      row.discipline,
      payload.title,
      payload.organiser,
      payload.location,
      payload.contact,
      payload.email,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(term);
  });

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-1 text-capitalize">{meta.title}</h1>
          <p className="text-secondary mb-0">
            {meta.subtitle} · {data.total} total
            {counts.PENDING ? ` · ${counts.PENDING} pending review on this page` : ''}
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            type="search"
            className="form-control"
            style={{ minWidth: 240 }}
            placeholder="Search reference, title, name…"
            aria-label={`Search ${meta.title}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {(search || statusFilter) && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <ul className="nav nav-pills mb-3 gap-1">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${statusFilter === '' ? 'active' : ''}`}
            onClick={() => setStatusFilter('')}
          >
            All <span className={`badge ms-1 ${statusFilter === '' ? 'text-bg-light' : 'text-bg-secondary'}`}>{data.rows.length}</span>
          </button>
        </li>
        {statusTabs.map((status) => (
          <li className="nav-item" key={status}>
            <button
              type="button"
              className={`nav-link ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {INBOX_STATUS_META[status]?.label || status}{' '}
              <span className={`badge ms-1 ${statusFilter === status ? 'text-bg-light' : 'text-bg-secondary'}`}>
                {counts[status] || 0}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Message message={message} error={actionError} />
      {visibleRows.map((row) => {
        if (kind === 'submissions') {
          return <SubmissionCard key={row.id} row={row} busy={busy} onReview={review} />;
        }
        if (kind === 'applications') {
          return <ApplicationCard key={row.id} row={row} busy={busy} onReview={review} />;
        }
        return (
          <article key={row.id} className="card admin-inbox-card mb-3">
            <div className="card-header d-flex justify-content-between align-items-center gap-2">
              <h2 className="h5 mb-0">{row.reference}</h2>
              <StatusPill status={row.status} />
            </div>
            <div className="card-body">
              <div className="admin-inbox-grid">
                {Object.entries(row.payload || row)
                  .filter(([key]) => !['id', 'reference', 'status', 'createdAt', 'sample'].includes(key))
                  .map(([key, value]) => (
                    <div key={key} className="admin-inbox-field">
                      <div className="admin-inbox-field-label">{key}</div>
                      <div className="admin-inbox-field-value">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            <div className="card-footer bg-white d-flex justify-content-end">
              <ReviewActions
                kind={kind}
                currentStatus={row.status}
                busy={busy}
                onReview={(status) => review(row.id, status)}
              />
            </div>
          </article>
        );
      })}
      {!visibleRows.length && (
        <div className="card card-body text-center text-secondary py-5">
          {data.rows.length ? 'No records match this filter on the current page.' : meta.empty}
        </div>
      )}
      {data.total > 0 && (
        <div className="card">
          <Pagination
            page={data.page}
            total={data.total}
            onPage={(page) => setQuery({ page: String(page) })}
          />
        </div>
      )}
    </>
  );
}
