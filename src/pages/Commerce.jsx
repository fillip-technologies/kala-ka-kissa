import { PUBLIC_ENDPOINTS, endpoint } from '../admin/shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '../context/useCart.js';
import { useAuth } from '../context/useAuth.js';
import { usePublicData } from '../context/usePublicData.js';
import { api, post } from '../services/api.js';
import { openPayment } from '../services/paymentCheckout.js';
import './commerce.css';

const money = (value) =>
  Number(value).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
function Shell({ title, children }) {
  return (
    <main className="shop-commerce">
      <div className="shop-heading">
        <h1>{title}</h1>
        <nav>
          <Link to="/cart">Cart</Link>
          <Link to="/orders">My orders</Link>
        </nav>
      </div>
      {children}
    </main>
  );
}

export function CartPage() {
  const { items, setQuantity, removeItem } = useCart();
  const { paintings = [], crafts = [] } = usePublicData();
  const products = [...paintings, ...crafts];
  return (
    <Shell title="Your collection">
      <div className="shop-panel">
        {!items.length && (
          <p>
            Your cart is empty. <Link to="/paintings">Explore paintings</Link>
          </p>
        )}
        {items.map((item) => {
          const product = products.find((row) => row.id === item.id);
          return (
            <div className="shop-line" key={item.id}>
              {product?.image && <img src={product.image} alt="" />}
              <div>
                <h2>{product?.title || 'Unavailable product'}</h2>
                <p>{product ? money(product.price) : 'Remove this item to continue'}</p>
                <small>Available: {product?.stock || 0}</small>
              </div>
              <label>
                Quantity
                <input
                  aria-label={'Quantity for ' + (product?.title || item.id)}
                  type="number"
                  min="1"
                  max={Math.min(1000, product?.stock || 1)}
                  value={item.qty}
                  onChange={(event) => setQuantity(item.id, Number(event.target.value))}
                />
              </label>
              <button onClick={() => removeItem(item.id)}>Remove</button>
            </div>
          );
        })}
      </div>
      {items.length > 0 && (
        <Link className="shop-button" to="/checkout">
          Continue to delivery
        </Link>
      )}
    </Shell>
  );
}

export function CheckoutPage() {
  const { items, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null),
    [address, setAddress] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  // Persist the key with the exact request. Refresh/back cannot create the same order twice.
  function requestKey(payload) {
    const signature = JSON.stringify(payload);
    const previous = JSON.parse(sessionStorage.getItem('kkk-checkout-request') || 'null');
    if (previous?.signature === signature) return previous.key;
    const key = crypto.randomUUID();
    sessionStorage.setItem('kkk-checkout-request', JSON.stringify({ signature, key }));
    return key;
  }
  async function delivery(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setQuote(null);
    const value = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const delivery = await api(endpoint(PUBLIC_ENDPOINTS.DELIVERY_PINCODES_BY_PINCODE, { pincode: value.pincode }));
      if (!delivery.serviceable) throw new Error(delivery.message);
      const result = await post(PUBLIC_ENDPOINTS.CHECKOUT_QUOTE, { items, pincode: value.pincode });
      setAddress(value);
      setQuote(result);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function place() {
    setBusy(true);
    setError('');
    try {
      const payload = { items, address };
      const result = await api(PUBLIC_ENDPOINTS.ORDERS, {
        method: 'POST',
        headers: { 'Idempotency-Key': requestKey(payload) },
        body: JSON.stringify({ ...payload, quoteHash: quote.quoteHash }),
      });
      // The order now owns these items. Payment retries happen on its saved detail page.
      items.forEach((item) => removeItem(item.id));
      navigate('/orders/' + result.order.id);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title="Delivery & checkout">
      {!user ? (
        <p>
          <Link to="/login" state={{ from: '/checkout' }}>
            Log in to place your order
          </Link>
          . Art lovers can sign up and log in immediately.
        </p>
      ) : !items.length ? (
        <p>Your cart is empty.</p>
      ) : (
        <div className="shop-columns">
          <form className="shop-panel" onSubmit={delivery} onChange={() => setQuote(null)}>
            <h2>Delivery address</h2>
            <label>
              Full name
              <input
                name="full_name"
                defaultValue={user.name}
                required
                minLength="2"
                maxLength="100"
                autoComplete="name"
              />
            </label>
            <label>
              Mobile
              <input name="mobile" required pattern="[0-9+]{10,15}" autoComplete="tel" />
            </label>
            <label>
              Address
              <input
                name="address_line1"
                required
                minLength="5"
                maxLength="191"
                autoComplete="address-line1"
              />
            </label>
            <label>
              Address line 2
              <input name="address_line2" maxLength="191" autoComplete="address-line2" />
            </label>
            <label>
              City
              <input
                name="city"
                required
                minLength="2"
                maxLength="100"
                autoComplete="address-level2"
              />
            </label>
            <label>
              State
              <input
                name="state"
                required
                minLength="2"
                maxLength="100"
                autoComplete="address-level1"
              />
            </label>
            <label>
              Pincode
              <input
                name="pincode"
                required
                pattern="[1-9][0-9]{5}"
                maxLength="6"
                autoComplete="postal-code"
              />
            </label>
            <button className="shop-button" disabled={busy}>
              Check delivery & get final price
            </button>
          </form>
          <section className="shop-panel">
            <h2>Order summary</h2>
            {quote ? (
              <>
                {quote.items.map((item) => (
                  <p className="shop-between" key={item.id}>
                    <span>
                      {item.title} × {item.qty}
                    </span>
                    <strong>{money(item.total / 100)}</strong>
                  </p>
                ))}
                <p className="shop-between">
                  Shipping (GST included)<strong>{money(quote.shipping / 100)}</strong>
                </p>
                <p className="shop-total shop-between">
                  Final payment<strong>{money(quote.total / 100)}</strong>
                </p>
                <p>
                  Prices include applicable configured taxes. Payment is selected on the next
                  step.
                </p>
                <button className="shop-button" disabled={busy} onClick={place}>
                  Place order
                </button>
              </>
            ) : (
              <p>Enter your address to check delivery and current prices.</p>
            )}
          </section>
        </div>
      )}
      {error && (
        <p role="alert" className="shop-error">
          {error}
        </p>
      )}
    </Shell>
  );
}

export function CustomerOrdersPage() {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [page, setPage] = useState(1);
  useEffect(() => {
    let live = true;
    api(PUBLIC_ENDPOINTS.ORDERS + "?page=" + (page))
      .then((data) => {
        if (live) setData(data);
      })
      .catch((error) => {
        if (live) setError(error.message);
      });
    return () => {
      live = false;
    };
  }, [page]);
  return (
    <Shell title="My orders">
      {error && (
        <p role="alert">
          {error}{' '}
          <Link to="/login" state={{ from: '/orders' }}>
            Log in
          </Link>
        </p>
      )}
      {data?.rows?.map((order) => (
        <Link className="shop-panel shop-order" key={order.id} to={'/orders/' + order.id}>
          <strong>{order.number}</strong>
          <span>{new Date(order.createdAt).toLocaleString('en-IN')}</span>
          <span>
            {order.status} · {order.paymentStatus}
          </span>
          <strong>{money(order.total)}</strong>
        </Link>
      ))}
      {data && !data.rows.length && <p>No orders yet.</p>}
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>
        Previous
      </button>{' '}
      <button disabled={!data || page * 10 >= data.total} onClick={() => setPage(page + 1)}>
        Next
      </button>
    </Shell>
  );
}

export function CustomerOrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null),
    [gateways, setGateways] = useState([]),
    [gateway, setGateway] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const result = await api(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID, { id: id }));
        if (live) setOrder(result.order);
      } catch (error) {
        if (live) setError(error.message);
      }
    }
    load();
    const timer = setInterval(load, 15000);
    api(PUBLIC_ENDPOINTS.PAYMENT_GATEWAYS)
      .then((result) => {
        if (live) {
          setGateways(result.gateways);
          setGateway(result.gateways[0]?.name || '');
        }
      })
      .catch((error) => {
        if (live) setError(error.message);
      });
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [id]);
  async function refresh() {
    setOrder((await api(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID, { id: id }))).order);
  }
  async function verify(reference) {
    setBusy(true);
    setError('');
    try {
      await post(endpoint(PUBLIC_ENDPOINTS.PAYMENTS_BY_REFERENCE_VERIFY, { reference: reference }));
      await refresh();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function pay() {
    setBusy(true);
    setError('');
    try {
      const result = await post(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID_PAYMENT, { id: id }), { gateway });
      await refresh();
      if (result.status === 'SUCCESS') return;
      if (result.status === 'ERROR' || result.status === 'CREATING')
        throw new Error(result.message || 'Verify payment before retrying.');
      await openPayment(result.checkout, () => verify(result.reference));
    } catch (error) {
      setError(error.message);
      await refresh().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  async function cancel() {
    setBusy(true);
    try {
      await post(endpoint(PUBLIC_ENDPOINTS.ORDERS_BY_ID_CANCEL, { id: id }));
      await refresh();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title="Order details">
      {error && (
        <p role="alert" className="shop-error">
          {error}
        </p>
      )}
      {!order ? (
        <p>Loading order…</p>
      ) : (
        <>
          <section className="shop-panel">
            <h2>{order.number}</h2>
            <p>
              {order.status} · Payment {order.paymentStatus}
            </p>
            {order.status === 'PAYMENT_REVIEW' && (
              <p>
                Payment received; fulfillment needs review. Please contact support with this
                order number.
              </p>
            )}
            {order.items.map((item) => (
              <div className="shop-line" key={item.id}>
                <img src={item.image} alt="" />
                <div>
                  {item.title} × {item.qty}
                  <p>
                    {item.status} {item.tracking?.courier} {item.tracking?.number}
                  </p>
                </div>
                <strong>{money(Number(item.unitPrice) * item.qty)}</strong>
              </div>
            ))}
            <p>
              Delivery: {order.address?.address_line1}, {order.address?.city},{' '}
              {order.address?.pincode}
            </p>
            <p className="shop-total">
              Total {money(order.total)} · Shipping {money(order.shipping)}
            </p>
            {order.paymentStatus !== 'SUCCESS' &&
              !['CANCELLED', 'EXPIRED'].includes(order.status) && (
                <>
                  <label>
                    Payment gateway
                    <select
                      value={gateway}
                      onChange={(event) => setGateway(event.target.value)}
                    >
                      {gateways.map((row) => (
                        <option key={row.name} value={row.name}>
                          {row.name} {row.environment === 'sandbox' ? '(test)' : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                  {!gateways.length && (
                    <p>
                      Online payments have not been enabled. Your order can be cancelled below.
                    </p>
                  )}
                  <button className="shop-button" disabled={busy || !gateway} onClick={pay}>
                    Continue payment
                  </button>{' '}
                  <button disabled={busy} onClick={cancel}>
                    Cancel unpaid order
                  </button>
                </>
              )}
          </section>
          <section className="shop-panel">
            <h2>Payment history</h2>
            {!order.payments.length && <p>No payment attempted.</p>}
            {order.payments.map((payment) => (
              <div className="shop-payment" key={payment.id}>
                <strong>
                  {payment.gateway} · {payment.status}
                </strong>
                <p>
                  {money(payment.amount)} · {payment.method} · {payment.bankReference}
                </p>
                <small>
                  {payment.reference} · {payment.environment}
                </small>
                <br />
                <button disabled={busy} onClick={() => verify(payment.reference)}>
                  Verify payment
                </button>
              </div>
            ))}
          </section>
        </>
      )}
    </Shell>
  );
}
