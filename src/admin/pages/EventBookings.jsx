import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { ADMIN_ENDPOINTS as A, endpoint } from '../shared/apiEndpoints.js';

export default function EventBookings() {
  const [filter, setFilter] = useState({ page: 1, status: '', eventId: '' });
  const [data, setData] = useState(null), [error, setError] = useState(''), [tick, setTick] = useState(0);
  const query = new URLSearchParams(Object.entries(filter).filter(([, value]) => value !== '')).toString();
  useEffect(() => {
    let live = true;
    api(A.EVENT_BOOKINGS + '?' + query).then(result => { if (live) { setData(result); setError(''); } })
      .catch(err => { if (live) setError(err.message); });
    return () => { live = false; };
  }, [query, tick]);
  async function verify(reference) {
    try {
      await api(endpoint(A.COMMERCE_PAYMENTS_BY_REFERENCE_VERIFY, { reference }), 'POST');
      setTick(tick + 1);
    } catch (err) { setError(err.message); }
  }
  return <>
    <h1 className="admin-title">Event bookings & payments</h1>
    <div className="card card-body d-flex flex-row gap-3 my-3 flex-wrap">
      <label>Status<select className="form-select" value={filter.status} onChange={e => setFilter({ ...filter, page: 1, status: e.target.value })}><option value="">All</option>{['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'PAYMENT_REVIEW'].map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Event ID<input type="number" min="1" className="form-control" value={filter.eventId} onChange={e => setFilter({ ...filter, page: 1, eventId: e.target.value })} /></label>
      <button className="btn btn-outline-secondary" onClick={() => setTick(tick + 1)}>Refresh</button>
    </div>
    {error && <p className="alert alert-danger">{error}</p>}
    {data?.rows.map(order => <article className="card card-body mb-3" key={order.id}>
      <h2 className="h5">{order.items[0]?.title} · {order.number}</h2>
      <p>{order.customer?.name} · {order.customer?.email} · {order.address?.mobile}</p>
      <p>{order.items[0]?.event?.startDate} · {order.items[0]?.event?.venue} · {order.items[0]?.qty} ticket(s)</p>
      <strong>₹{order.total} · {order.status} · {order.paymentStatus}</strong>
      <p className="small">{new Date(order.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      {Number(order.total) === 0 && <p>Free booking — no payment required.</p>}
      {order.payments.map(payment => <div key={payment.id} className="d-flex gap-3 align-items-center flex-wrap my-2">
        <span>{payment.gateway} · {payment.status} · ₹{payment.amount} · {payment.reference}</span>
        {payment.status !== 'SUCCESS' && <button className="btn btn-sm btn-outline-primary" onClick={() => verify(payment.reference)}>Verify payment</button>}
      </div>)}
    </article>)}
    {data && <div className="d-flex gap-3 align-items-center"><button className="btn btn-outline-secondary" disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>Previous</button><span>{data.total} bookings · Page {filter.page}</span><button className="btn btn-outline-secondary" disabled={filter.page * 10 >= data.total} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Next</button></div>}
  </>;
}
