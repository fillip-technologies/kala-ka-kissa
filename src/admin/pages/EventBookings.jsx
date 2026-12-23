import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { useData, Loading, Message, ImagePreview, Pagination } from '../components/Common.jsx';
import { inr, statusLabel, statusTone } from '../utils/dashboardFormat.js';
import { formatDay } from '../utils/days.js';

// Tickets booked for events on the website. Filters live in the page address.

const STATUSES = [
  ['CONFIRMED', 'Confirmed'],
  ['PENDING_PAYMENT', 'Waiting for payment'],
  ['PAYMENT_REVIEW', 'Payment to check'],
  ['CANCELLED', 'Cancelled'],
  ['EXPIRED', 'Expired'],
];
const bookedOn = (value) =>
  new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

function BookingRow({ order, busy, onCheck }) {
  const item = order.items[0] || {};
  const event = item.event || {};
  const mobile = order.address?.mobile;
  return (
    <tr>
      <td>
        <div className="d-flex gap-3">
          <ImagePreview src={item.image} label={item.title} />
          <div>
            <div className="fw-semibold">{item.title}</div>
            <div className="text-secondary">{[event.startDate && formatDay(event.startDate), event.time].filter(Boolean).join(', ')}</div>
            <div className="text-secondary">{[event.venue, event.city].filter(Boolean).join(', ')}</div>
          </div>
        </div>
      </td>
      <td>
        <div>{order.customer?.name || order.address?.full_name}</div>
        {order.customer?.email && <div><a href={`mailto:${order.customer.email}`}>{order.customer.email}</a></div>}
        {mobile && <a href={`tel:${mobile}`}>{mobile}</a>}
      </td>
      <td>{item.qty}</td>
      <td className="text-nowrap">{Number(order.total) === 0 ? 'Free' : inr(order.total)}</td>
      <td>
        <span className={`admin-status-pill admin-status-pill--${statusTone(order.status)}`}>
          {STATUSES.find(([key]) => key === order.status)?.[1] || statusLabel(order.status)}
        </span>
        {order.payments.map((payment) => (
          <div key={payment.id} className="mt-1">
            <div className="text-secondary">{statusLabel(payment.gateway)} payment: {statusLabel(payment.status).toLowerCase()}</div>
            {payment.status !== 'SUCCESS' && (
              <button type="button" className="btn btn-sm btn-outline-primary mt-1" disabled={busy} onClick={() => onCheck(payment.reference)}>Check payment</button>
            )}
          </div>
        ))}
      </td>
      <td>
        <div className="text-nowrap">{order.number}</div>
        <div className="text-secondary">{bookedOn(order.createdAt)}</div>
      </td>
    </tr>
  );
}

export default function EventBookings() {
  const [query, setQuery] = useSearchParams();
  const status = query.get('status') || '';
  const eventId = query.get('eventId') || '';
  const q = query.get('q') || '';
  const page = query.get('page') || '1';
  const [search, setSearch] = useState(q);
  const filters = { status, eventId, q, page };
  const clean = (values) => Object.fromEntries(Object.entries(values).filter(([, value]) => value));
  const { data, loading, error, reload } = useData(`${ADMIN_ENDPOINTS.EVENT_BOOKINGS}?${new URLSearchParams(clean(filters))}`);
  // Keep the last list on screen while a filter loads, so the page does not flash.
  const [shown, setShown] = useState(null);
  if (data && data !== shown) setShown(data);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  function goTo(next) {
    setMessage('');
    setActionError('');
    setQuery(clean({ ...filters, page: '', ...next }));
  }

  // Asks the payment gateway for the latest status of this payment.
  async function checkPayment(reference) {
    setBusy(true);
    setMessage('');
    setActionError('');
    try {
      await api(endpoint(ADMIN_ENDPOINTS.COMMERCE_PAYMENTS_BY_REFERENCE_VERIFY, { reference }), 'POST');
      setMessage('Payment checked. The booking now shows the latest status.');
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const counts = shown?.counts || {};
  const all = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const filtered = status || eventId || q;

  return (
    <>
      <h1 className="admin-title mb-3">Event bookings</h1>
      <Message message={message} error={actionError || (shown ? error : '')} />
      <div className="enq-tabs" role="group" aria-label="Filter by status">
        {[['', 'All', all], ...STATUSES.map(([key, label]) => [key, label, counts[key] || 0])].map(([key, label, count]) => (
          <button type="button" key={key || 'all'} className={status === key ? 'is-active' : ''} aria-pressed={status === key} onClick={() => goTo({ status: key })}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>
      <div className="enq-toolbar">
        <select className="form-select w-auto mw-100" aria-label="Event" value={eventId} onChange={(event) => goTo({ eventId: event.target.value })}>
          <option value="">All events</option>
          {(shown?.events || []).map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
        </select>
        <form className="enq-search" role="search" onSubmit={(event) => { event.preventDefault(); goTo({ q: search.trim() }); }}>
          <input className="form-control" type="search" placeholder="Search name, email or booking number" aria-label="Search bookings" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button className="btn btn-outline-primary">Search</button>
        </form>
      </div>

      <div className="card">
        {!shown ? <Loading loading={loading} error={error} /> : !shown.rows.length ? (
          <div className="enq-empty">
            <strong>{filtered ? 'No matching bookings' : 'No event bookings yet'}</strong>
            {filtered ? (
              <button type="button" className="btn btn-outline-secondary mt-2" onClick={() => { setSearch(''); goTo({ status: '', eventId: '', q: '' }); }}>Show all bookings</button>
            ) : (
              <span>Bookings appear here when someone books a ticket on the website. To accept bookings, open an event in <Link to="/site/events">Exhibitions &amp; events</Link> and turn on ticket booking.</span>
            )}
          </div>
        ) : (
          <div className="table-responsive" aria-busy={loading}>
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ minWidth: 260 }}>Event</th>
                  <th>Customer</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Booking</th>
                </tr>
              </thead>
              <tbody>
                {shown.rows.map((order) => <BookingRow key={order.id} order={order} busy={busy || loading} onCheck={checkPayment} />)}
              </tbody>
            </table>
          </div>
        )}
        {shown?.total > 0 && <Pagination page={shown.page} total={shown.total} onPage={(next) => goTo({ page: String(next) })} />}
      </div>
    </>
  );
}
