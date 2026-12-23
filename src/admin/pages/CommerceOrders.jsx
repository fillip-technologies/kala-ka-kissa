import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ImagePreview, Loading, Pagination } from '../components/Common.jsx';
import { api } from '../api.js';
import { inr, statusLabel, statusTone } from '../utils/dashboardFormat.js';
import CommerceFilter from '../components/CommerceFilter.jsx';

export default function CommerceOrders() {
  const [searchParams] = useSearchParams();
  const selectedOrder = searchParams.get('order');
  const queue = searchParams.get('queue') || '';
  const [filter, setFilter] = useState({ period: searchParams.get('period') || 'today', from: searchParams.get('from') || '', to: searchParams.get('to') || '', page: 1 });
  const [data, setData] = useState(null),
    [error, setError] = useState('');
  const query = new URLSearchParams(filter).toString();
  const orderQuery = query + (selectedOrder ? '&order=' + encodeURIComponent(selectedOrder) : '') + (queue ? '&queue=' + encodeURIComponent(queue) : '');
  async function refresh() {
    try {
      setData(await api(ADMIN_ENDPOINTS.COMMERCE_ORDERS + '?' + orderQuery));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  }
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const result = await api(ADMIN_ENDPOINTS.COMMERCE_ORDERS + '?' + orderQuery);
        if (live) {
          setData(result);
          setError('');
        }
      } catch (error) {
        if (live) setError(error.message);
      }
    }
    load();
    const timer = setInterval(load, 30000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [orderQuery]);
  async function fulfill(event, item) {
    event.preventDefault();
    try {
      await api(
        endpoint(ADMIN_ENDPOINTS.COMMERCE_ITEMS_BY_ID_FULFILL, { id: item.id }),
        'POST',
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      await refresh();
    } catch (error) {
      setError(error.message);
    }
  }
  const views = [
    ['fulfillment', 'To send', '/commerce/orders?queue=fulfillment'],
    ['unpaid', 'Awaiting payment', '/commerce/orders?queue=unpaid'],
    ['', 'All orders by date', '/commerce/orders'],
  ];
  return (
    <>
      <h1 className="admin-title">Orders</h1>
      <div className="filter-tabs">
        {views.map(([key, label, url]) => (
          <Link key={label} to={url} className={queue === key ? 'is-active' : ''} aria-current={queue === key ? 'page' : undefined}
            onClick={() => setFilter({ ...filter, page: 1 })}>{label}</Link>
        ))}
      </div>
      {!queue && <CommerceFilter filter={filter} setFilter={setFilter} refresh={refresh} />}
      {error && <p className="alert alert-danger">{error}</p>}
      {!data && !error && <Loading loading />}
      {data?.rows.map((order) => (
        <article className="order" key={order.id}>
          <header className="order-slip">
            <h2>{order.number}</h2>
            <p>{new Date(order.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
            <p className="order-total">{inr(order.total)}</p>
            <p>
              <span className={`admin-status-pill admin-status-pill--${statusTone(order.status)}`}>{statusLabel(order.status)}</span>
              <small>Payment {statusLabel(order.paymentStatus).toLowerCase()}</small>
            </p>
            <address>
              <strong>{order.address?.full_name}</strong><br />
              {[order.address?.address_line1, order.address?.city].filter(Boolean).join(', ')}<br />
              {[order.address?.state, order.address?.pincode].filter(Boolean).join(' ')}<br />
              {order.address?.mobile && <a href={'tel:' + order.address.mobile}>{order.address.mobile}</a>}
            </address>
          </header>
          <div className="order-items">
            {order.status === 'PAYMENT_REVIEW' && (
              <div className="alert alert-warning">
                Check this order’s payment and stock history before you send it.
              </div>
            )}
            {order.items.map((item) => (
              <div className="order-item" key={item.id}>
                <ImagePreview src={item.image} label={item.title} />
                <div>
                  <strong className="row-title">{item.title}</strong>
                  <p>{item.quantity} × {inr(item.selling_price)}, {statusLabel(item.status).toLowerCase()}</p>
                  <details>
                    <summary>Price breakdown per unit</summary>
                    <dl className="sums">
                      <div><dt>Entered price</dt><dd>{inr(item.entered_price)}</dd></div>
                      <div><dt>Commission</dt><dd>{inr(item.commission)}</dd></div>
                      <div><dt>GST</dt><dd>{inr(item.commission_gst)}</dd></div>
                      <div><dt>Vendor payable</dt><dd>{inr(item.vendor_payable)}</dd></div>
                    </dl>
                  </details>
                {item.product_type !== 'event' && order.paymentStatus === 'SUCCESS' &&
                  order.inventoryState === 'COMMITTED' &&
                  order.status !== 'PAYMENT_REVIEW' &&
                  item.status !== 'DELIVERED' && (
                    <form
                      className="commerce-fulfill"
                      onSubmit={(event) => fulfill(event, item)}
                    >
                      <select name="status" className="form-select" required defaultValue="">
                        <option value="" disabled>
                          Next status
                        </option>
                        {item.status === 'CONFIRMED' && (
                          <option value="PROCESSING">Processing</option>
                        )}
                        {['CONFIRMED', 'PROCESSING'].includes(item.status) && (
                          <option value="SHIPPED">Shipped</option>
                        )}
                        {item.status === 'SHIPPED' && (
                          <option value="DELIVERED">Delivered</option>
                        )}
                      </select>
                      <input
                        name="courier"
                        aria-label="Courier"
                        className="form-control"
                        placeholder="Courier"
                        defaultValue={item.tracking?.courier || ''}
                      />
                      <input
                        name="trackingNumber"
                        aria-label="Tracking number"
                        className="form-control"
                        placeholder="Tracking number"
                        defaultValue={item.tracking?.number || ''}
                      />
                      <button className="btn btn-primary">Update item</button>
                    </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        </article>
      ))}
      {data && !data.rows.length && (
        <p className="empty">{queue === 'fulfillment' ? 'Every paid order has been sent.' : queue ? 'No orders are waiting for payment.' : 'No orders in this period. Try a longer one.'}</p>
      )}
      {data?.total > 0 && <Pagination page={filter.page} total={data.total} perPage={15} onPage={(page) => setFilter({ ...filter, page })} />}
    </>
  );
}
