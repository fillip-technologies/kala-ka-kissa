import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_ENDPOINTS } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { Loading } from '../components/Common.jsx';
import { ACTIVITY_LABELS, dateLabel, indiaDay, inr, statusLabel, statusTone, timeLabel } from '../utils/dashboardFormat.js';

const PERIODS = { today: 'Today', week: 'Last 7 days', '15days': 'Last 15 days', month: 'This month', custom: 'Custom dates' };
export default function Dashboard({ account }) {
  const superadmin = account?.role === 'superadmin';
  const today = indiaDay(new Date());
  const [filter, setFilter] = useState({ period: 'week', from: today, to: today, type: '' });
  const [pages, setPages] = useState([null]);
  const [snapshot, setSnapshot] = useState(null), [tick, setTick] = useState(0);
  const cursor = pages.at(-1);
  const query = new URLSearchParams({ period: filter.period, type: filter.type,
    ...(filter.period === 'custom' ? { from: filter.from, to: filter.to } : {}), ...(cursor ? { cursor } : {}) }).toString();
  const incomplete = filter.period === 'custom' && (!filter.from || !filter.to || filter.from > filter.to);
  useEffect(() => {
    if (incomplete) return;
    let live = true;
    async function load() {
      try {
        const data = await api(ADMIN_ENDPOINTS.ROOT + '?' + query);
        if (live) setSnapshot({ query, data, error: '' });
      } catch (error) {
        if (live) setSnapshot(previous => ({ query, data: previous?.query === query ? previous.data : null, error: error.message }));
      }
    }
    load();
    const timer = setInterval(load, 30000);
    return () => { live = false; clearInterval(timer); };
  }, [query, tick, incomplete]);
  const data = snapshot?.query === query ? snapshot.data : null;
  const error = snapshot?.query === query ? snapshot.error : '';
  function change(name, value) { setFilter(previous => ({ ...previous, [name]: value })); setPages([null]); }
  const pending = data?.pending || {};
  const attention = [
    ['Orders to process', pending.fulfillment, '/commerce/orders?queue=fulfillment', 'order'],
    ['Requests awaiting review', pending.requests, superadmin ? '/requests?status=PENDING' : null, 'request'],
    ...(superadmin ? [
      ['KYC awaiting review', pending.kyc, '/users?tab=kyc&kycStatus=PENDING', 'kyc'],
      ['Vendor onboarding', pending.vendor, '/users?tab=kyc', 'vendor'],
      ['Profile switches', pending.profile, '/users?tab=switches', 'profile'],
      ['Content approvals', pending.content, '/creator-submissions?status=PENDING', 'content'],
    ] : []),
    ['Awaiting payment', pending.unpaidOrders, '/commerce/orders?queue=unpaid', 'order'],
  ];
  const metrics = [
    ['order', 'New orders / bookings'], ['request', superadmin ? 'Customer requests' : 'Your requests / artist enquiries'],
    ...(superadmin ? [['vendor', 'Vendor registrations'], ['kyc', 'KYC submissions'], ['profile', 'Profile switches'], ['content', 'Content submissions'], ['enquiry', 'New enquiries']]
      : [['content', 'Your content submissions']]),
  ];
  const rows = data?.activity?.rows || [];
  return <div className="dashboard-overview">
    <header className="dashboard-header">
      <div><p className="commerce-eyebrow">ACTIVITY OVERVIEW</p>
        <h1 className="admin-title mb-1">{superadmin ? 'Superadmin dashboard' : 'Vendor dashboard'}</h1>
        <p className="text-secondary mb-0">{superadmin ? 'Orders, requests and approvals across Kala Ka Kissa.' : 'Your orders, requests and account updates in one place.'}</p>
      </div>
      <span className="dashboard-live"><span /> Auto refresh · 30 sec</span>
    </header>
    <section className="dashboard-attention card" aria-label="Needs attention">
      <div className="dashboard-section-heading"><h2>Needs attention</h2><span>Pending work · all dates</span></div>
      <div className="dashboard-attention-grid">{attention.map(([label, count, url, kind]) => {
        const content = <><strong>{count ?? '—'}</strong><span>{label}</span><span className="dashboard-arrow">↗</span></>;
        return url ? <Link key={label} to={url} className={count ? 'has-pending' : ''}>{content}</Link>
          : <button key={label} className={count ? 'has-pending' : ''} onClick={() => change('type', kind)}>{content}</button>;
      })}</div>
    </section>
    {data?.ownKyc && <div className="dashboard-kyc"><strong>{data.ownKyc.reference}</strong>
      <span>Your KYC</span><span className={`admin-status-pill admin-status-pill--${statusTone(data.ownKyc.status)}`}>{statusLabel(data.ownKyc.status)}</span>
      {data.ownKyc.submittedAt && <small>Submitted {dateLabel(data.ownKyc.submittedAt)}</small>}
    </div>}
    <section className="card dashboard-activity" aria-label="Datewise activity">
      <div className="dashboard-section-heading"><div><h2>Datewise activity</h2><p>Newest first · India Standard Time (IST)</p></div>
        {data && <span>{dateLabel(data.range.from + 'T12:00:00+05:30')} – {dateLabel(data.range.to + 'T12:00:00+05:30')}</span>}
      </div>
      <div className="dashboard-controls">
        <label>Period<select className="form-select" value={filter.period} onChange={event => change('period', event.target.value)}>{Object.entries(PERIODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {filter.period === 'custom' && <><label>From<input className="form-control" type="date" value={filter.from} onChange={event => change('from', event.target.value)} /></label><label>To (inclusive)<input className="form-control" type="date" value={filter.to} onChange={event => change('to', event.target.value)} /></label></>}
        <label>Activity type<select className="form-select" value={filter.type} onChange={event => change('type', event.target.value)}><option value="">All activity</option>{Object.entries(ACTIVITY_LABELS).filter(([kind]) => superadmin || !['enquiry'].includes(kind)).map(([kind, label]) => <option key={kind} value={kind}>{label}</option>)}</select></label>
        <button className="btn btn-outline-primary" type="button" onClick={() => setTick(value => value + 1)}>Refresh</button>
      </div>
      {incomplete && <p className="alert alert-info mx-3">Choose both dates with From on or before To.</p>}
      {error && <div className="alert alert-danger mx-3" role="alert">{error}</div>}
      <div className="dashboard-metrics">{metrics.map(([kind, label]) => <button key={kind} type="button" className={filter.type === kind ? 'is-active' : ''} onClick={() => change('type', filter.type === kind ? '' : kind)}>
        <span>{label}</span><strong>{data?.periodCounts?.[kind] ?? '—'}</strong><small>Selected dates</small>
      </button>)}</div>
      {!data && !incomplete && <div className="px-4"><Loading loading={!error} /></div>}
      {data && <><div className="table-responsive"><table className="table dashboard-table align-middle mb-0">
        <thead><tr><th>S.No.</th><th>Time (IST)</th><th>Type / reference</th><th>Details</th><th>Status</th><th>Amount</th><th>Action</th></tr></thead>
        <tbody>{rows.map((item, index) => <Fragment key={item.key}>
          {(index === 0 || indiaDay(rows[index - 1].date) !== indiaDay(item.date)) && <tr className="dashboard-date-row"><th colSpan="7">{dateLabel(item.date)}</th></tr>}
          <tr><td className="admin-table-id">{(pages.length - 1) * 15 + index + 1}</td>
            <td className="text-nowrap"><time dateTime={item.date}>{timeLabel(item.date)}</time></td>
            <td><span className={`dashboard-type dashboard-type--${item.kind}`}>{ACTIVITY_LABELS[item.kind]}</span><strong className="dashboard-reference">{item.reference}</strong></td>
            <td><strong className="dashboard-title">{item.title}</strong><span className="dashboard-person">{item.name}</span>{item.note && <small className="dashboard-note">{item.note}</small>}</td>
            <td><span className={`admin-status-pill admin-status-pill--${statusTone(item.status)}`}>{statusLabel(item.status)}</span>{item.paymentStatus && <small className="dashboard-payment">Payment: {statusLabel(item.paymentStatus)}</small>}</td>
            <td className="text-nowrap fw-semibold">{item.amount !== undefined ? inr(item.amount) : '—'}</td>
            <td>{item.url ? <Link className="btn btn-sm btn-outline-primary text-nowrap" to={item.url}>{item.kind === 'order' ? 'View order' : ['request', 'kyc', 'profile', 'content'].includes(item.kind) ? 'View / review' : 'View details'}</Link> : <span className="text-secondary small">Status update</span>}</td>
          </tr></Fragment>)}
          {!rows.length && <tr><td colSpan="7" className="dashboard-empty">No activity for these dates and filters.</td></tr>}
        </tbody>
      </table></div>
      <div className="card-footer dashboard-pagination"><span>{data.activity.total} activities · Page {pages.length}{!superadmin && ' · Your records only'}</span><div className="btn-group">
        <button className="btn btn-outline-secondary btn-sm" disabled={pages.length === 1} onClick={() => setPages(previous => previous.slice(0, -1))}>Previous</button>
        <button className="btn btn-outline-secondary btn-sm" disabled={!data.activity.nextCursor} onClick={() => setPages(previous => [...previous, data.activity.nextCursor])}>Next</button>
      </div></div></>}
    </section>
    <section className="dashboard-catalog" aria-label="Catalog overview"><span>Catalog overview</span>
      <Link to="/art_products">Paintings <strong>{data?.paintings ?? '—'}</strong></Link><Link to="/craft_products">Crafts <strong>{data?.crafts ?? '—'}</strong></Link>
      <Link to="/artist_profiles">Artists <strong>{data?.artists ?? '—'}</strong></Link><Link to="/commerce/inventory">Active products <strong>{data?.activeProducts ?? '—'}</strong></Link>
    </section>
  </div>;
}
