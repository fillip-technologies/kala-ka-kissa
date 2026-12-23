import { ADMIN_ENDPOINTS, endpoint as endpointPath } from '../shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Pagination } from '../components/Common.jsx';
import { inr, statusLabel } from '../utils/dashboardFormat.js';
import CommerceFilter from '../components/CommerceFilter.jsx';
export default function CommerceHistory({ payments = false, account }) {
  const [filter, setFilter] = useState({ period: 'month', from: '', to: '', page: 1 });
  const [data, setData] = useState(null),
    [error, setError] = useState('');
  const endpoint =
    (payments ? ADMIN_ENDPOINTS.COMMERCE_PAYMENTS : ADMIN_ENDPOINTS.COMMERCE_HISTORY) + '?' + new URLSearchParams(filter);
  async function refresh() {
    try {
      setData(await api(endpoint));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  }
  useEffect(() => {
    let live = true;
    api(endpoint)
      .then((result) => {
        if (live) {
          setData(result);
          setError('');
        }
      })
      .catch((error) => {
        if (live) setError(error.message);
      });
    return () => {
      live = false;
    };
  }, [endpoint]);
  async function verify(reference) {
    try {
      await api(endpointPath(ADMIN_ENDPOINTS.COMMERCE_PAYMENTS_BY_REFERENCE_VERIFY, { reference: reference }), 'POST');
      await refresh();
    } catch (error) {
      setError(error.message);
    }
  }
  async function reconcile() {
    try {
      await api(ADMIN_ENDPOINTS.COMMERCE_RECONCILE, 'POST');
      await refresh();
    } catch (error) {
      setError(error.message);
    }
  }
  async function link(event, reference) {
    event.preventDefault();
    try {
      await api(
        endpointPath(ADMIN_ENDPOINTS.COMMERCE_PAYMENTS_BY_REFERENCE_LINK, { reference: reference }),
        'POST',
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      await refresh();
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <>
      <div className="commerce-heading">
        <h1 className="admin-title">
          {payments ? 'Payments' : 'Audit history'}
        </h1>
        {payments && account.role === 'superadmin' && (
          <button className="btn btn-outline-primary" onClick={reconcile}>
            Check pending payments
          </button>
        )}
      </div>
      <CommerceFilter filter={filter} setFilter={setFilter} refresh={refresh} />
      {error && <p className="alert alert-danger">{error}</p>}
      {payments && (
        <p className="text-secondary">
          Verify asks the payment gateway whether the money arrived.
        </p>
      )}
      <div className="card table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Date</th>
              <th>{payments ? 'Payment / order' : 'Event / order'}</th>
              <th>Amount</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data?.rows.map((row) => (
              <tr key={row.id}>
                <td>
                  {new Date(row.createdAt).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                  })}
                </td>
                <td>
                  {payments ? (
                    <>
                      <strong>
                        {row.gateway}, {statusLabel(row.status).toLowerCase()}
                      </strong>
                      <p className="mb-0 small">
                        {row.reference}
                        <br />
                        {row.order.number}
                        <br />
                        {row.environment}, stock {String(row.order.inventory).toLowerCase()}
                      </p>
                    </>
                  ) : (
                    <>
                      <strong>{row.kind}</strong>
                      <p className="small">
                        Order {row.order_id || '—'}, vendor {row.account_id || '—'}
                        <br />
                        {row.reference}
                      </p>
                    </>
                  )}
                </td>
                <td className="text-nowrap">{inr(row.amount)}</td>
                <td>
                  {payments ? (
                    <>
                      <p className="mb-1">
                        {[row.payment_method, row.bank_reference, row.provider_payment_id].filter(Boolean).join(', ')}
                      </p>
                      {row.last_error && <p className="text-danger small">{row.last_error}</p>}
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => verify(row.reference)}
                      >
                        Verify
                      </button>
                      {account.role === 'superadmin' &&
                        row.status === 'ERROR' &&
                        !row.provider_order_id &&
                        ['razorpay', 'instamojo'].includes(row.gateway) && (
                          <form
                            onSubmit={(event) => link(event, row.reference)}
                            className="d-flex gap-2 mt-2"
                          >
                            <input
                              name="providerOrderId"
                              aria-label="Gateway order ID from merchant dashboard"
                              placeholder="Merchant dashboard order ID"
                              required
                              className="form-control"
                            />
                            <button className="btn btn-sm btn-outline-secondary">
                              Link & verify
                            </button>
                          </form>
                        )}
                    </>
                  ) : (
                    <details>
                      <summary>
                        {row.product_type || 'Accounting'} {row.product_id || ''}, quantity{' '}
                        {row.quantity ?? '—'}
                      </summary>
                      <pre className="commerce-json">
                        {JSON.stringify(row.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.rows.length && <p className="p-4">No records in this period.</p>}
      </div>
      {data?.total > 0 && <Pagination page={filter.page} total={data.total} perPage={payments ? 20 : 25} onPage={(page) => setFilter({ ...filter, page })} />}
    </>
  );
}
