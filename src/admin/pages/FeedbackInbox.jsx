import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resourceEndpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { useData, Loading, Message, Pagination } from '../components/Common.jsx';

// Feedback sent from the "Feedback" tab on every website page (its own table, not enquiries).
// Filter by status, star rating and search; read the message, reply by email and move it NEW → READ → RESOLVED.

const STATUSES = [
  { key: 'NEW', label: 'New', badge: 'text-bg-primary' },
  { key: 'READ', label: 'Seen', badge: 'text-bg-warning' },
  { key: 'RESOLVED', label: 'Resolved', badge: 'text-bg-success' },
];
const statusMeta = (key) => STATUSES.find((s) => s.key === key) || { key, label: key, badge: 'text-bg-secondary' };
const RATING_LABELS = ['No rating', 'Poor', 'Okay', 'Good', 'Very good', 'Loved it'];

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

function timeAgo(value) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

function Stars({ value }) {
  return (
    <span aria-label={`${value} of 5 stars`} style={{ color: '#D9A13B', letterSpacing: 1 }}>
      {'★'.repeat(value)}<span style={{ color: '#E0D5C7' }}>{'★'.repeat(5 - value)}</span>
    </span>
  );
}

const replyLink = (row) => {
  const subject = 'Thank you for your feedback — Kala Ka Kissa';
  const body = `Hi ${row.name.split(' ')[0]},\n\nThank you for sharing your feedback with Kala Ka Kissa.\n\n\n\n— Kala Ka Kissa team\n\n----\nYour feedback:\n${row.message}`;
  return `mailto:${row.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

function FeedbackCard({ row, busy, onStatus }) {
  const [open, setOpen] = useState(row.status === 'NEW');
  const meta = statusMeta(row.status);
  const long = row.message.length > 220;

  return (
    <article className={`card mb-3 ${row.status === 'NEW' ? 'border-primary' : ''}`} data-feedback={row.id}>
      <div className="card-body">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-2">
          <div>
            <h2 className="h5 mb-1">{row.name}</h2>
            <div className="d-flex flex-wrap align-items-center gap-2 small">
              {row.rating > 0
                ? <span><Stars value={row.rating} /> <span className="text-secondary ms-1">{RATING_LABELS[row.rating]}</span></span>
                : <span className="text-secondary">No rating</span>}
              <span className="badge rounded-pill text-bg-light border">{row.role}</span>
              {row.page && <span className="badge rounded-pill text-bg-light border" title="Page the feedback was sent from">Page: {row.page}</span>}
            </div>
          </div>
          <div className="text-end small text-secondary">
            <span className={`badge ${meta.badge}`}>{meta.label}</span>
            <div className="mt-1" title={formatDate(row.createdAt)}>{formatDate(row.createdAt)} · {timeAgo(row.createdAt)}</div>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-3 mt-3 small">
          <a href={`mailto:${row.email}`} className="text-decoration-none">✉ {row.email}</a>
          <span className={row.consent ? 'text-success' : 'text-danger'}>{row.consent ? '✓ Agreed to be contacted' : '✗ No consent to contact'}</span>
        </div>

        <div className="mt-3 p-3 rounded bg-light border" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {open || !long ? row.message : `${row.message.slice(0, 220).trimEnd()}…`}
          {long && (
            <button type="button" className="btn btn-link btn-sm p-0 ms-1 align-baseline" onClick={() => setOpen((o) => !o)}>
              {open ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
          <div className="d-flex flex-wrap gap-2">
            {row.consent && (
              <a className="btn btn-sm btn-primary" href={replyLink(row)} onClick={() => row.status === 'NEW' && onStatus(row, 'READ')}>
                Reply by email
              </a>
            )}
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => navigator.clipboard?.writeText(row.email)}>Copy email</button>
          </div>
          <div className="d-flex flex-wrap gap-2">
            {row.status === 'NEW' && <button type="button" disabled={busy} className="btn btn-sm btn-outline-warning" onClick={() => onStatus(row, 'READ')}>Mark seen</button>}
            {row.status !== 'RESOLVED' && <button type="button" disabled={busy} className="btn btn-sm btn-success" onClick={() => onStatus(row, 'RESOLVED')}>Mark resolved</button>}
            {row.status !== 'NEW' && <button type="button" disabled={busy} className="btn btn-sm btn-outline-secondary" onClick={() => onStatus(row, 'NEW')}>Mark as new</button>}
          </div>
        </div>
      </div>
    </article>
  );
}

function RatingSummary({ summary, rating, onRating }) {
  if (!summary) return null;
  const max = Math.max(1, ...Object.values(summary.breakdown));
  return (
    <div className="card card-body mb-3">
      <div className="d-flex flex-wrap align-items-center gap-4">
        <div className="text-center" style={{ minWidth: 120 }}>
          <div className="display-6 fw-semibold">{summary.average ?? '—'}</div>
          {summary.average && <Stars value={Math.round(summary.average)} />}
          <div className="small text-secondary">{summary.rated} rated</div>
        </div>
        <div className="flex-grow-1" style={{ minWidth: 220 }}>
          {[5, 4, 3, 2, 1].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onRating(rating === n ? '' : String(n))}
              className={`d-flex align-items-center gap-2 w-100 border-0 bg-transparent p-0 mb-1 small ${rating === n ? 'fw-bold' : ''}`}
              title={rating === n ? 'Show all ratings' : `Show only ${n}-star feedback`}
            >
              <span style={{ width: 28 }}>{n} ★</span>
              <span className="flex-grow-1 rounded" style={{ height: 8, background: '#F1EBE3' }}>
                <span className="d-block rounded" style={{ height: 8, width: `${(summary.breakdown[n] / max) * 100}%`, background: '#D9A13B' }} />
              </span>
              <span className="text-secondary" style={{ width: 28, textAlign: 'right' }}>{summary.breakdown[n]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FeedbackInbox() {
  const [query, setQuery] = useSearchParams();
  const status = query.get('status') || '';
  const ratingParam = query.get('rating') || '';
  const rating = Number(ratingParam) || 0;
  const q = query.get('q') || '';
  const page = query.get('page') || '1';
  const [search, setSearch] = useState(q);
  const params = new URLSearchParams({ page });
  if (status) params.set('status', status);
  if (rating) params.set('rating', String(rating));
  if (q) params.set('q', q);
  const { data, loading, error, reload } = useData(`${resourceEndpoint('inbox', 'feedback')}?${params}`);
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const setFilter = (next) => {
    const merged = { status, rating: ratingParam, q, ...next, page: '1' };
    setQuery(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)));
  };

  async function changeStatus(row, next) {
    setBusy(true);
    setActionError('');
    setMessage('');
    try {
      await api(resourceEndpoint('inbox', 'feedback', 'review', { id: row.id }), 'POST', { status: next });
      setMessage(`${row.name}'s feedback marked as ${statusMeta(next).label.toLowerCase()}.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const counts = data?.counts || {};
  const all = STATUSES.reduce((sum, s) => sum + (counts[s.key] || 0), 0);
  const tabs = [{ key: '', label: 'All', count: all }, ...STATUSES.map((s) => ({ ...s, count: counts[s.key] || 0 }))];
  const filtered = q || status || rating;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-1">Feedback</h1>
          <p className="text-secondary mb-0">Ratings and comments from the website’s Feedback tab.{counts.NEW ? ` ${counts.NEW} new.` : ''}</p>
        </div>
        <form
          className="d-flex gap-2"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter({ q: search.trim() });
          }}
        >
          <input className="form-control" type="search" placeholder="Search name, email, page, message…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 260 }} aria-label="Search feedback" />
          <button className="btn btn-outline-primary">Search</button>
          {q && <button type="button" className="btn btn-link" onClick={() => { setSearch(''); setFilter({ q: '' }); }}>Clear</button>}
        </form>
      </div>

      <RatingSummary summary={data?.summary} rating={rating} onRating={(value) => setFilter({ rating: value })} />

      <ul className="nav nav-pills mb-3 gap-1">
        {tabs.map((tab) => (
          <li className="nav-item" key={tab.key || 'all'}>
            <button type="button" className={`nav-link ${status === tab.key ? 'active' : ''}`} onClick={() => setFilter({ status: tab.key })}>
              {tab.label} <span className={`badge ms-1 ${status === tab.key ? 'text-bg-light' : 'text-bg-secondary'}`}>{tab.count}</span>
            </button>
          </li>
        ))}
        {rating > 0 && (
          <li className="nav-item ms-auto">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setFilter({ rating: '' })}>{rating} ★ only · clear</button>
          </li>
        )}
      </ul>

      <Message message={message} error={actionError} />
      {!data ? (
        <Loading loading={loading} error={error} />
      ) : (
        <>
          {data.rows.map((row) => <FeedbackCard key={row.id} row={row} busy={busy} onStatus={changeStatus} />)}
          {!data.rows.length && (
            <div className="card card-body text-center text-secondary py-5">
              {filtered ? 'No feedback matches this filter.' : 'No feedback yet. It will appear here when someone uses the Feedback tab on the website.'}
            </div>
          )}
          {data.total > 0 && (
            <div className="card">
              <Pagination page={data.page} total={data.total} onPage={(p) => setQuery({ ...Object.fromEntries(query), page: String(p) })} />
            </div>
          )}
        </>
      )}
    </>
  );
}
