import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ADMIN_ENDPOINTS, adminApiUrl, endpoint, resourceEndpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { useData, Loading, Message, ImagePreview, Pagination } from '../components/Common.jsx';
import OpportunityTabs from '../components/OpportunityTabs.jsx';
import { artForm, typeName } from '../config/opportunityLabels.js';

// One page for both opportunity forms on the website, as two tabs:
//   applications  "Apply" form: an artist wants to join an opportunity
//   submissions   "Submit an opportunity" form: an organiser wants theirs published
// Same layout as EnquiryInbox: list on the left, the selected record on the right.

const KINDS = {
  applications: {
    plural: 'applications',
    search: 'Search name, email or opportunity',
    empty: 'They will appear here when an artist applies to an opportunity on the website.',
  },
  submissions: {
    plural: 'opportunities',
    search: 'Search title, organiser or email',
    empty: 'They will appear here when an organiser submits an opportunity on the website.',
  },
};
const STATUSES = [
  { key: 'PENDING', label: 'Pending', tone: 'warning' },
  { key: 'APPROVED', label: 'Approved', tone: 'success' },
  { key: 'REJECTED', label: 'Rejected', tone: 'danger' },
];
const statusMeta = (key) => STATUSES.find((s) => s.key === key) || { key, label: key, tone: 'muted' };

const opportunityName = (row) => row.opportunity?.title || `Opportunity #${row.opportunityId}`;

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const shortDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const telLink = (phone) => `tel:${phone.replace(/\s/g, '')}`;
const mailLink = (to, subject, body) =>
  `mailto:${to}?subject=${encodeURIComponent(subject + ' — Kala Ka Kissa')}&body=${encodeURIComponent(body)}`;
const applicantMail = (row) => mailLink(
  row.email,
  `Your application for ${opportunityName(row)}`,
  `Hi ${row.name.split(' ')[0]},\n\nThank you for applying to ${opportunityName(row)}.\n\n\n\n— Kala Ka Kissa team\n\nReference: ${row.reference}`,
);
const organiserMail = ({ payload, reference }) => mailLink(
  payload.email,
  `Your opportunity: ${payload.title}`,
  `Hi ${payload.contact.split(' ')[0]},\n\nThank you for submitting "${payload.title}".\n\n\n\n— Kala Ka Kissa team\n\nReference: ${reference}`,
);

function StatusPill({ status }) {
  const meta = statusMeta(status);
  return <span className={`admin-status-pill admin-status-pill--${meta.tone}`}>{meta.label}</span>;
}

// The three lines each list row shows.
const summary = {
  applications: (row) => ({ title: row.name, line: opportunityName(row), note: `${artForm(row.discipline)}, ${row.city}` }),
  submissions: ({ payload }) => ({ title: payload.title, line: `By ${payload.organiser}`, note: typeName(payload.type) }),
};

function InboxListItem({ kind, row, selected, onSelect }) {
  const { title, line, note } = summary[kind](row);
  return (
    <li>
      <button
        type="button"
        className={`enq-item${selected ? ' is-selected' : ''}${row.status === 'PENDING' ? ' is-new' : ''}`}
        aria-current={selected || undefined}
        onClick={() => onSelect(row.id)}
      >
        <span className="enq-item-body">
          <span className="enq-item-top">
            <span className="enq-item-name">{title}</span>
            <StatusPill status={row.status} />
          </span>
          <span className="enq-item-topic">{line}</span>
          <span className="enq-item-top">
            <span className="enq-item-snippet">{note}</span>
            <time className="enq-item-date" dateTime={row.createdAt}>{shortDate(row.createdAt)}</time>
          </span>
        </span>
      </button>
    </li>
  );
}

function ApplicationDetail({ row, busy, onStatus, onBack }) {
  return (
    <article className="enq-detail" aria-label={`Application from ${row.name}`}>
      <button type="button" className="btn btn-sm btn-outline-secondary enq-back" onClick={onBack}>All applications</button>
      <header className="enq-detail-header">
        <div className="enq-detail-title">
          <h2>{row.name}</h2>
          <p>Applied for <strong className="text-body">{opportunityName(row)}</strong></p>
          <p>{formatDate(row.createdAt)}</p>
        </div>
        <StatusPill status={row.status} />
      </header>

      <dl className="enq-facts">
        <div>
          <dt>Email</dt>
          <dd><a href={`mailto:${row.email}`}>{row.email}</a></dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{row.phone ? <a href={telLink(row.phone)}>{row.phone}</a> : <span className="text-secondary">Not given</span>}</dd>
        </div>
        <div>
          <dt>City</dt>
          <dd>{row.city}</dd>
        </div>
        <div>
          <dt>Art form</dt>
          <dd>{artForm(row.discipline)}</dd>
        </div>
        <div>
          <dt>Portfolio</dt>
          <dd><a href={row.portfolio} target="_blank" rel="noreferrer">Open portfolio</a></dd>
        </div>
        <div>
          <dt>Work sample</dt>
          <dd>
            {row.sample
              ? <a href={adminApiUrl(endpoint(ADMIN_ENDPOINTS.SITE_APPLICATIONS_BY_ID_SAMPLE, { id: row.id }))}>Download sample</a>
              : <span className="text-secondary">Not attached</span>}
          </dd>
        </div>
        <div>
          <dt>Permission to contact</dt>
          <dd className={row.consent ? '' : 'text-danger'}>{row.consent ? 'Yes, agreed' : 'No, not given'}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd>{row.reference}</dd>
        </div>
      </dl>

      <section className="enq-message">
        <h3>Why they are applying</h3>
        <p>{row.note}</p>
      </section>

      <footer className="enq-actions">
        {row.status === 'PENDING' ? (
          <>
            <button type="button" className="btn btn-success" disabled={busy} onClick={() => onStatus(row, 'APPROVED')}>Approve</button>
            <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={() => onStatus(row, 'REJECTED')}>Reject</button>
          </>
        ) : (
          <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => onStatus(row, 'PENDING')}>Move back to pending</button>
        )}
        <a className="btn btn-outline-primary" href={applicantMail(row)}>Email applicant</a>
      </footer>
    </article>
  );
}

function SubmissionDetail({ row, busy, onStatus, onBack }) {
  const { payload } = row;
  const notGiven = <span className="text-secondary">Not given</span>;
  return (
    <article className="enq-detail" aria-label={`Opportunity: ${payload.title}`}>
      <button type="button" className="btn btn-sm btn-outline-secondary enq-back" onClick={onBack}>All opportunities</button>
      <header className="enq-detail-header">
        <div className="enq-detail-title">
          <h2>{payload.title}</h2>
          <p>Submitted by <strong className="text-body">{payload.organiser}</strong></p>
          <p>{formatDate(row.createdAt)}</p>
        </div>
        <StatusPill status={row.status} />
      </header>

      <section className="enq-message mt-4">
        <h3>What will be published</h3>
        {payload.cover && <ImagePreview src={payload.cover} label={payload.title} className="admin-preview-cover" />}
        <p className="mt-2">{payload.description}</p>
      </section>
      <dl className="enq-facts">
        <div><dt>Type</dt><dd>{typeName(payload.type)}</dd></div>
        <div><dt>Art forms</dt><dd>{(payload.disciplines || []).map(artForm).join(', ')}</dd></div>
        <div><dt>Last date to apply</dt><dd>{payload.deadline}</dd></div>
        <div><dt>Where</dt><dd>{payload.mode === 'Online' ? 'Online' : `${payload.location} (${payload.mode})`}</dd></div>
        <div><dt>Program dates</dt><dd>{payload.dates || notGiven}</dd></div>
        <div><dt>Reward or grant</dt><dd>{payload.reward || notGiven}</dd></div>
        <div><dt>Who can apply</dt><dd>{payload.eligibility}</dd></div>
        <div>
          <dt>How artists apply</dt>
          <dd>{payload.applyVia === 'external' ? <a href={payload.applyLink} target="_blank" rel="noreferrer">On the organiser&rsquo;s website</a> : 'Form on Kala Ka Kissa'}</dd>
        </div>
      </dl>

      <section className="enq-message">
        <h3>Organiser contact (private, not published)</h3>
      </section>
      <dl className="enq-facts mt-2">
        <div><dt>Contact person</dt><dd>{payload.contact}</dd></div>
        <div><dt>Email</dt><dd><a href={`mailto:${payload.email}`}>{payload.email}</a></dd></div>
        <div><dt>Phone</dt><dd>{payload.phone ? <a href={telLink(payload.phone)}>{payload.phone}</a> : notGiven}</dd></div>
        <div><dt>Website</dt><dd>{payload.website ? <a href={payload.website} target="_blank" rel="noreferrer">{payload.website}</a> : notGiven}</dd></div>
        <div><dt>Reference</dt><dd>{row.reference}</dd></div>
      </dl>

      <footer className="enq-actions">
        {row.status === 'PENDING' && (
          <>
            <button type="button" className="btn btn-success" disabled={busy} onClick={() => onStatus(row, 'APPROVED')}>Approve and publish</button>
            <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={() => onStatus(row, 'REJECTED')}>Reject</button>
          </>
        )}
        {row.status === 'APPROVED' && <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={() => onStatus(row, 'PENDING')}>Remove from website</button>}
        {row.status === 'REJECTED' && <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => onStatus(row, 'PENDING')}>Move back to pending</button>}
        <a className="btn btn-outline-primary" href={organiserMail(row)}>Email organiser</a>
      </footer>
    </article>
  );
}

function resultMessage(kind, row, status) {
  const { title } = summary[kind](row);
  if (kind === 'applications') return `${title}'s application marked as ${statusMeta(status).label.toLowerCase()}.`;
  if (status === 'APPROVED') return `"${title}" is approved and now on the website.`;
  if (row.status === 'APPROVED') return `"${title}" is removed from the website and back in pending.`;
  return `"${title}" marked as ${statusMeta(status).label.toLowerCase()}.`;
}

export default function OpportunityInbox() {
  const { kind } = useParams();
  if (!KINDS[kind]) return <Message error="This page does not exist." />;
  return <Inbox key={kind} kind={kind} />;
}

function Inbox({ kind }) {
  const meta = KINDS[kind];
  const Detail = kind === 'applications' ? ApplicationDetail : SubmissionDetail;
  const [query, setQuery] = useSearchParams();
  const status = query.get('status') || '';
  const q = query.get('q') || '';
  const page = query.get('page') || '1';
  const [search, setSearch] = useState(q);
  const params = new URLSearchParams({ page });
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const { data, loading, error, reload } = useData(`${resourceEndpoint('inbox', kind)}?${params}`);
  // Keep the last list on screen while a filter or status change loads, so the page does not flash.
  const [shown, setShown] = useState(null);
  if (data && data !== shown) setShown(data);
  const [selectedId, setSelectedId] = useState(null);
  const panesRef = useRef(null);
  // On phones the details replace a long list, so bring their start back into view.
  useEffect(() => {
    if (selectedId && panesRef.current?.getBoundingClientRect().top < 0) panesRef.current.scrollIntoView();
  }, [selectedId]);
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [reviews, setReviews] = useState(0); // refreshes the tab counts after each decision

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
      await api(resourceEndpoint('inbox', kind, 'review', { id: row.id }), 'POST', { status: next });
      setMessage(resultMessage(kind, row, next));
      reload();
      setReviews((count) => count + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const rows = shown?.rows || [];
  const picked = rows.find((row) => row.id === selectedId);
  const current = picked || rows[0]; // wide screens always show one record
  const counts = shown?.counts || {};
  const all = STATUSES.reduce((sum, s) => sum + (counts[s.key] || 0), 0);
  const tabs = [{ key: '', label: 'All', count: all }, ...STATUSES.map((s) => ({ ...s, count: counts[s.key] || 0 }))];

  return (
    <>
      <OpportunityTabs key={reviews} current={kind} />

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
            <input className="form-control" type="search" placeholder={meta.search} value={search} onChange={(event) => setSearch(event.target.value)} aria-label={`Search ${meta.plural}`} />
            <button className="btn btn-outline-primary">Search</button>
            {q && <button type="button" className="btn btn-outline-secondary" onClick={() => { setSearch(''); goTo({ q: '' }); }}>Clear</button>}
          </form>
        </div>

        {!shown ? (
          <div className="p-4"><Loading loading={loading} error={error} /></div>
        ) : !rows.length ? (
          <div className="enq-empty">
            <strong>{q || status ? `No matching ${meta.plural}` : `No ${meta.plural} yet`}</strong>
            <span>{q || status ? 'Try another status or search.' : meta.empty}</span>
          </div>
        ) : (
          <div ref={panesRef} className={`enq-panes${picked ? ' has-picked' : ''}`} aria-busy={loading}>
            <ul className="enq-list" aria-label={meta.plural}>
              {rows.map((row) => <InboxListItem key={row.id} kind={kind} row={row} selected={row.id === current.id} onSelect={setSelectedId} />)}
            </ul>
            <Detail key={current.id} row={current} busy={busy || loading} onStatus={changeStatus} onBack={() => setSelectedId(null)} />
          </div>
        )}
        {shown?.total > 0 && <Pagination page={shown.page} total={shown.total} onPage={(p) => goTo({ page: String(p) })} />}
      </div>
    </>
  );
}
