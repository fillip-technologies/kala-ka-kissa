import { ADMIN_ENDPOINTS } from '../shared/apiEndpoints.js';
import { adminApiUrl } from '../shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { dateLabel } from '../utils/dashboardFormat.js';
import CommerceFilter from '../components/CommerceFilter.jsx';
const money = (amount) =>
  Number(amount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
export default function CommerceReports({ account }) {
  const [filter, setFilter] = useState({ period: 'month', from: '', to: '', page: 1 });
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const query = new URLSearchParams(filter).toString();
  async function refresh() {
    try {
      setData(await api(ADMIN_ENDPOINTS.COMMERCE_REPORTS + "?" + (query)));
      setError('');
    } catch (error) {
      setError(error.message);
    }
  }
  useEffect(() => {
    let live = true;
    api(ADMIN_ENDPOINTS.COMMERCE_REPORTS + "?" + (query))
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
  }, [query]);
  async function payout(event) {
    event.preventDefault();
    try {
      const result = await api(
        ADMIN_ENDPOINTS.COMMERCE_PAYOUTS,
        'POST',
        Object.fromEntries(new FormData(event.currentTarget)),
      );
      setMessage(result.message);
      await refresh();
    } catch (error) {
      setError(error.message);
    }
  }
  const maxGross = Math.max(1, ...(data?.daily.map((day) => day.gross) || []));
  return (
    <>
      <div className="commerce-heading">
        <h1 className="admin-title">Reports</h1>
        <a
          className="btn btn-outline-primary"
          href={adminApiUrl(ADMIN_ENDPOINTS.COMMERCE_REPORTS + "?" + (query) + "&format=csv")}
        >
          Export CSV
        </a>
      </div>
      <CommerceFilter filter={filter} setFilter={setFilter} refresh={refresh} />
      {error && <p className="alert alert-danger">{error}</p>}
      {message && <p className="alert alert-info">{message}</p>}
      {data && (
        <>
          <div className="statement">
            <section aria-labelledby="statement-period">
              <h2 id="statement-period">This period</h2>
              <dl className="sums">
                <div><dt>Orders</dt><dd>{data.totals.orders}</dd></div>
                <div><dt>Collected for products</dt><dd>{money(data.totals.gross)}</dd></div>
                <div><dt>Entered price total</dt><dd>{money(data.totals.entered)}</dd></div>
                <div><dt>Commission</dt><dd>{money(data.totals.commission)}</dd></div>
                <div><dt>GST collected</dt><dd>{money(data.totals.commissionGst)}</dd></div>
                <div className="sums-total"><dt>Vendor payable</dt><dd>{money(data.totals.payable)}</dd></div>
              </dl>
            </section>
            <section aria-labelledby="statement-all">
              <h2 id="statement-all">Vendor payouts, all time</h2>
              <dl className="sums">
                <div><dt>Paid out</dt><dd>{money(data.lifetime.paidOut)}</dd></div>
                <div className="sums-total"><dt>Still to pay</dt><dd>{money(data.lifetime.outstanding)}</dd></div>
              </dl>
              <p className="text-secondary">
                Verified sales only, without shipping. Still to pay is what vendors have earned minus the payouts
                recorded here. Refunds, TCS/TDS and automatic bank transfers are not included.
              </p>
            </section>
          </div>
          <h2>Day by day</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th className="text-end">Orders</th>
                  <th className="bar-col">Collected</th>
                  <th className="text-end">Commission</th>
                  <th className="text-end">GST</th>
                  <th className="text-end">Vendor payable</th>
                </tr>
              </thead>
              <tbody>
                {data.daily.map((day) => (
                  <tr key={day.day}>
                    <td className="text-nowrap">{dateLabel(day.day + 'T12:00:00+05:30')}</td>
                    <td className="text-end">{day.orders}</td>
                    <td className="bar-col">
                      {money(day.gross)}
                      <i style={{ width: (day.gross / maxGross) * 100 + '%' }} aria-hidden="true" />
                    </td>
                    <td className="text-end">{money(day.commission)}</td>
                    <td className="text-end">{money(day.commissionGst)}</td>
                    <td className="text-end">{money(day.payable)}</td>
                  </tr>
                ))}
                {!data.daily.length && <tr><td colSpan="6" className="table-empty">No sales in this period. Try a longer one.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
      {account.role === 'superadmin' && (
        <form className="card p-4 mt-4" onSubmit={payout}>
          <h2>Record a vendor payout</h2>
          <p className="text-secondary">
            Make the bank transfer first, then record it here. This does not send money.
          </p>
          <div className="row g-3">
            <label className="col-md-2">
              Vendor ID
              <input name="vendorId" type="number" min="1" className="form-control" required />
            </label>
            <label className="col-md-2">
              Amount ₹
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                className="form-control"
                required
              />
            </label>
            <label className="col-md-3">
              Bank reference
              <input
                name="reference"
                minLength="3"
                maxLength="100"
                className="form-control"
                required
              />
            </label>
            <label className="col-md-2">
              Method
              <input
                name="method"
                placeholder="NEFT / UPI"
                className="form-control"
                required
                minLength="2"
              />
            </label>
            <label className="col-md-3">
              Note
              <input name="note" className="form-control" maxLength="500" />
            </label>
          </div>
          <button className="btn btn-primary align-self-start mt-3">Record payout</button>
        </form>
      )}
    </>
  );
}
