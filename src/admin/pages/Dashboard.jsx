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
  const notSentKyc = Math.max(0, (pending.vendor || 0) - (pending.kyc || 0));
  // [count, label, link (none: show it in the activity list), action]
  const attention = [
    [pending.fulfillment, 'Orders to send', '/commerce/orders?queue=fulfillment', 'Open orders'],
    [pending.requests, 'Customer requests', superadmin ? '/requests?status=PENDING' : null, 'Review'],
    ...(superadmin ? [
      [pending.kyc, 'KYC to verify', '/users?tab=kyc&kycStatus=PENDING', 'Verify'],
      [pending.profile, 'Profile switches', '/users?tab=switches', 'Review'],
      [pending.content, 'Artist content', '/creator-submissions?status=PENDING', 'Review'],
    ] : []),
  ];
  const onOthers = [
    [pending.unpaidOrders, 'Orders not paid', '/commerce/orders?queue=unpaid'],
    ...(superadmin ? [[notSentKyc, 'KYC not sent', '/users?tab=kyc&kycStatus=NOT_SUBMITTED']] : []),
  ];
  const shop = [
    [data?.activeProducts, 'Products on sale', '/commerce/inventory'],
    [data?.paintings, 'Paintings', '/art_products'],
    [data?.crafts, 'Crafts', '/craft_products'],
    [data?.artists, 'Artists', '/artist_profiles'],
  ];
  const sideList = items => <ul>{items.map(([count, label, url]) =>
    <li key={label}><Link to={url}><span>{label}</span><strong>{data ? count ?? 0 : ''}</strong></Link></li>)}</ul>;
  const kinds = [
    ['order', 'Orders'], ['request', 'Requests'],
    ...(superadmin ? [['enquiry', 'Enquiries'], ['kyc', 'KYC'], ['vendor', 'New vendors'], ['profile', 'Profile switches'], ['content', 'Artist content']]
      : [['content', 'Your content']]),
  ];
  const counts = data?.periodCounts || {};
  const all = kinds.reduce((sum, [kind]) => sum + (counts[kind] || 0), 0);
  const rows = data?.activity?.rows || [];
  return <>
    <div className="page-head">
      <h1 className="admin-title">Overview</h1>
      <p className="page-date">{new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</p>
    </div>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    {data?.ownKyc && data.ownKyc.status !== 'APPROVED' && <p className="alert alert-warning">
      Your KYC ({data.ownKyc.reference}) is {statusLabel(data.ownKyc.status).toLowerCase()}{data.ownKyc.submittedAt && `, sent ${dateLabel(data.ownKyc.submittedAt)}`}.
    </p>}
    <section className="attention" aria-labelledby="attention-title">
      <h2 id="attention-title">Needs your attention</h2>
      <ul>{attention.map(([count, label, url, action]) => {
        const content = <><strong>{data ? count ?? 0 : '\u00a0'}</strong><span>{label}</span><em>{!data ? '\u00a0' : count ? action : 'All done'}</em></>;
        return <li key={label} className={data && !count ? 'is-clear' : ''}>{url ? <Link to={url}>{content}</Link>
          : <button type="button" onClick={() => change('type', 'request')}>{content}</button>}</li>;
      })}</ul>
    </section>
    <div className="overview">
    <section className="daybook" aria-labelledby="daybook-title">
      <div className="daybook-head">
        <h2 id="daybook-title">Recent activity</h2>
        <div className="daybook-period">
          <select className="form-select" aria-label="Show" value={filter.type} onChange={event => change('type', event.target.value)}>
            {[['', 'All activity', all], ...kinds.map(([kind, label]) => [kind, label, counts[kind] || 0])].map(([kind, label, count]) =>
              <option key={kind} value={kind}>{label}{data ? ` (${count})` : ''}</option>)}
          </select>
          <select className="form-select" aria-label="Period" value={filter.period} onChange={event => change('period', event.target.value)}>{Object.entries(PERIODS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          {filter.period === 'custom' && <><label>From<input className="form-control" type="date" value={filter.from} onChange={event => change('from', event.target.value)} /></label><label>To<input className="form-control" type="date" value={filter.to} onChange={event => change('to', event.target.value)} /></label></>}
          <button className="btn btn-outline-secondary" type="button" onClick={() => setTick(value => value + 1)}>Refresh</button>
        </div>
      </div>
      {incomplete && <p className="alert alert-info">Choose both dates, with From on or before To.</p>}
      {!data && !incomplete && <Loading loading={!error} />}
      {data && <><div className="table-responsive"><table className="table dashboard-table">
        <thead><tr><th>Time</th><th>What happened</th><th>Who</th><th>Status</th><th className="text-end">Amount</th></tr></thead>
        <tbody>{rows.map((item, index) => <Fragment key={item.key}>
          {(index === 0 || indiaDay(rows[index - 1].date) !== indiaDay(item.date)) && <tr className="dashboard-date-row"><th colSpan="5">{dateLabel(item.date)}</th></tr>}
          <tr>
            <td className="text-nowrap"><time dateTime={item.date}>{timeLabel(item.date)}</time></td>
            <td>{item.url ? <Link className="row-title" to={item.url}>{item.title}</Link> : <span className="row-title">{item.title}</span>}
              <small>{ACTIVITY_LABELS[item.kind]} {item.reference}</small>{item.note && <small>{item.note}</small>}</td>
            <td>{item.name}</td>
            <td><span className={`admin-status-pill admin-status-pill--${statusTone(item.status)}`}>{statusLabel(item.status)}</span>{item.paymentStatus && <small>Payment {statusLabel(item.paymentStatus).toLowerCase()}</small>}</td>
            <td className="text-nowrap text-end">{item.amount !== undefined && inr(item.amount)}</td>
          </tr></Fragment>)}
          {!rows.length && <tr><td colSpan="5" className="table-empty">Nothing recorded for these dates. Try a longer period.</td></tr>}
        </tbody>
      </table></div>
      <div className="pager"><span>{data.activity.total} entries, page {pages.length}</span><div>
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={pages.length === 1} onClick={() => setPages(previous => previous.slice(0, -1))}>Previous</button>
        <button type="button" className="btn btn-outline-secondary btn-sm" disabled={!data.activity.nextCursor} onClick={() => setPages(previous => [...previous, data.activity.nextCursor])}>Next</button>
      </div></div></>}
    </section>
      <div className="overview-side">
        <section aria-labelledby="overview-shop"><h2 id="overview-shop">In the shop</h2>{sideList(shop)}</section>
        <section aria-labelledby="overview-others"><h2 id="overview-others">Waiting on others</h2>{sideList(onOthers)}</section>
      </div>
    </div>
  </>;
}
