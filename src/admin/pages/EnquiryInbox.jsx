import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resourceEndpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { useData, Loading, Message, Pagination } from '../components/Common.jsx';

// Enquiries sent from the website's Enquire page.
// List on the left, the selected enquiry on the right (one pane at a time on phones).
// Each enquiry moves through NEW → READ → RESOLVED.

const STATUSES = [
  { key: 'NEW', label: 'New', tone: 'info' },
  { key: 'READ', label: 'In progress', tone: 'warning' },
  { key: 'RESOLVED', label: 'Resolved', tone: 'success' },
];
const statusMeta = (key) => STATUSES.find((s) => s.key === key) || { key, label: key, tone: 'muted' };

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

// Compact date for the list: time today, otherwise day and month (and year when it differs).
function shortDate(value) {
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }) });
}

const initials = (name) => {
  const words = name.trim().split(/\s+/);
  return ((words[0]?.[0] || '') + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase();
};
const telLink = (phone) => `tel:${phone.replace(/\s/g, '')}`;

const replyLink = (row) => {
  const subject = `Re: your enquiry about ${row.topic.toLowerCase()} — Kala Ka Kissa`;
  const body = `Hi ${row.name.split(' ')[0]},\n\nThank you for writing to Kala Ka Kissa.\n\n\n\n— Kala Ka Kissa team\n\n----\nYour message:\n${row.message}`;
  return `mailto:${row.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

function StatusPill({ status }) {
  const meta = statusMeta(status);
  return <span className={`admin-status-pill admin-status-pill--${meta.tone}`}>{meta.label}</span>;
}

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* Clipboard is unavailable; the address can still be selected by hand. */ }
  }
  return <button type="button" className="enq-copy" onClick={copy} aria-label={`Copy ${value}`}>{copied ? 'Copied' : 'Copy'}</button>;
}

function EnquiryListItem({ row, selected, onSelect }) {
  return (
    <li>
      <button
        type="button"
        className={`enq-item${selected ? ' is-selected' : ''}${row.status === 'NEW' ? ' is-new' : ''}`}
        aria-current={selected || undefined}
        data-enquiry={row.id}
        onClick={() => onSelect(row.id)}
      >
        <span className="enq-avatar" aria-hidden="true">{initials(row.name)}</span>
        <span className="enq-item-body">
          <span className="enq-item-top">
            <span className="enq-item-name">{row.name}</span>
            <time className="enq-item-date" dateTime={row.createdAt}>{shortDate(row.createdAt)}</time>
          </span>
          <span className="enq-item-top">
            <span className="enq-item-topic">{row.topic}</span>
            <StatusPill status={row.status} />
          </span>
          <span className="enq-item-snippet">{row.message}</span>
        </span>
      </button>
    </li>
  );
}

function EnquiryDetail({ row, busy, onStatus, onBack }) {
  return (
    <article className="enq-detail" aria-label={`Enquiry from ${row.name}`}>
      <button type="button" className="btn btn-sm btn-outline-secondary enq-back" onClick={onBack}>← All enquiries</button>
      <header className="enq-detail-header">
        <span className="enq-avatar enq-avatar--large" aria-hidden="true">{initials(row.name)}</span>
        <div className="enq-detail-title">
          <h2>{row.name}</h2>
          <p>{row.role} · {formatDate(row.createdAt)}</p>
        </div>
        <label className="enq-status">
          <span>Status</span>
          <select className="form-select form-select-sm" value={row.status} disabled={busy} onChange={(event) => onStatus(row, event.target.value)}>
            {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
        </label>
      </header>

      <dl className="enq-facts">
        <div>
          <dt>Email</dt>
          <dd><a href={`mailto:${row.email}`}>{row.email}</a> <CopyButton key={row.email} value={row.email} /></dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{row.phone ? <><a href={telLink(row.phone)}>{row.phone}</a> <CopyButton key={row.phone} value={row.phone} /></> : <span className="text-secondary">Not given</span>}</dd>
        </div>
        <div>
          <dt>Enquiry about</dt>
          <dd>{row.topic}</dd>
        </div>
        <div>
          <dt>Permission to contact</dt>
          <dd className={row.consent ? '' : 'text-danger'}>{row.consent ? 'Yes, agreed' : 'No, not given'}</dd>
        </div>
      </dl>

      <section className="enq-message">
        <h3>Message</h3>
        <p>{row.message}</p>
      </section>

      <footer className="enq-actions">
        <a className="btn btn-primary" href={replyLink(row)} onClick={() => row.status === 'NEW' && onStatus(row, 'READ')}>Reply by email</a>
        {row.phone && <a className="btn btn-outline-secondary" href={telLink(row.phone)}>Call</a>}
        {row.status !== 'RESOLVED' && <button type="button" className="btn btn-outline-success" disabled={busy} onClick={() => onStatus(row, 'RESOLVED')}>Mark resolved</button>}
      </footer>
    </article>
  );
}

export default function EnquiryInbox() {
  const [query, setQuery] = useSearchParams();
  const status = query.get('status') || '';
  const q = query.get('q') || '';
  const page = query.get('page') || '1';
  const [search, setSearch] = useState(q);
  const params = new URLSearchParams({ page });
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const { data, loading, error, reload } = useData(`${resourceEndpoint('inbox', 'enquiries')}?${params}`);
  // Keep the last list on screen while a filter or status change loads, so the page does not flash.
  const [shown, setShown] = useState(null);
  if (data && data !== shown) setShown(data);
  const [selectedId, setSelectedId] = useState(null);
  const panesRef = useRef(null);
  // On phones the message replaces a long list, so bring its start back into view.
  useEffect(() => {
    if (selectedId && panesRef.current?.getBoundingClientRect().top < 0) panesRef.current.scrollIntoView();
  }, [selectedId]);
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const goTo = (next) => {
    setSelectedId(null);
    setMessage('');
    setActionError('');
    setQuery(Object.fromEntries(Object.entries({ status, q, page: '1', ...next }).filter(([, v]) => v)));
  };

  async function changeStatus(row, next) {
    setBusy(true);
    setActionError('');
    setMessage('');
    try {
      await api(resourceEndpoint('inbox', 'enquiries', 'review', { id: row.id }), 'POST', { status: next });
      setMessage(`${row.name}'s enquiry marked as ${statusMeta(next).label.toLowerCase()}.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const rows = shown?.rows || [];
  const picked = rows.find((row) => row.id === selectedId);
  const current = picked || rows[0]; // wide screens always show one enquiry
  const counts = shown?.counts || {};
  const all = STATUSES.reduce((sum, s) => sum + (counts[s.key] || 0), 0);
  const tabs = [{ key: '', label: 'All', count: all }, ...STATUSES.map((s) => ({ ...s, count: counts[s.key] || 0 }))];

  return (
    <>
      <div className="mb-3">
        <h1 className="admin-title mb-1">Enquiries</h1>
        <p className="text-secondary mb-0">Messages sent from the website’s Enquire page.</p>
      </div>

      <Message message={message} error={actionError || (shown ? error : '')} />

      <div className="card enq-inbox">
        <div className="enq-toolbar">
          <div className="enq-tabs" role="group" aria-label="Filter by status">
            {tabs.map((tab) => (
              <button type="button" key={tab.key || 'all'} className={status === tab.key ? 'is-active' : ''} aria-pressed={status === tab.key} onClick={() => goTo({ status: tab.key })}>
                {tab.label} <span>{tab.count}</span>
              </button>
            ))}
          </div>
          <form
            className="enq-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              goTo({ q: search.trim() });
            }}
          >
            <input className="form-control" type="search" placeholder="Search name, email or message" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search enquiries" />
            <button className="btn btn-outline-primary">Search</button>
            {q && <button type="button" className="btn btn-outline-secondary" onClick={() => { setSearch(''); goTo({ q: '' }); }}>Clear</button>}
          </form>
        </div>

        {!shown ? (
          <div className="p-4"><Loading loading={loading} error={error} /></div>
        ) : !rows.length ? (
          <div className="enq-empty">
            <strong>{q || status ? 'No matching enquiries' : 'No enquiries yet'}</strong>
            <span>{q || status ? 'Try another status or search.' : 'They will appear here when someone uses the Enquire form on the website.'}</span>
          </div>
        ) : (
          <div ref={panesRef} className={`enq-panes${picked ? ' has-picked' : ''}`} aria-busy={loading}>
            <ul className="enq-list" aria-label="Enquiries">
              {rows.map((row) => <EnquiryListItem key={row.id} row={row} selected={row.id === current.id} onSelect={setSelectedId} />)}
            </ul>
            <EnquiryDetail key={current.id} row={current} busy={busy || loading} onStatus={changeStatus} onBack={() => setSelectedId(null)} />
          </div>
        )}
        {shown?.total > 10 && <Pagination page={shown.page} total={shown.total} onPage={(p) => goTo({ page: String(p) })} />}
      </div>
    </>
  );
}
