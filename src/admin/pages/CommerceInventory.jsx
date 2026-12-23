import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Pagination } from '../components/Common.jsx';
import { inr } from '../utils/dashboardFormat.js';
export default function CommerceInventory() {
  const [data, setData] = useState(null),
    [page, setPage] = useState(1),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  useEffect(() => {
    api(ADMIN_ENDPOINTS.COMMERCE_INVENTORY + "?page=" + (page))
      .then(setData)
      .catch((error) => setError(error.message));
  }, [page]);
  async function save(event, row) {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      await api(endpoint(ADMIN_ENDPOINTS.COMMERCE_INVENTORY_BY_TYPE_BY_ID, { type: row.type, id: row.id }), 'POST', {
        ...Object.fromEntries(new FormData(form)),
        key: crypto.randomUUID(),
      });
      setData(await api(ADMIN_ENDPOINTS.COMMERCE_INVENTORY + "?page=" + (page)));
      setError('');
      setMessage('Stock saved.');
      form.reset();
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <>
      <h1 className="admin-title">Stock</h1>
      <p className="text-secondary">
        Reserved units are held for customers who are still paying. Available is what is left to sell.
      </p>
      {error && <p className="alert alert-danger">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}
      <div className="card">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Physical</th>
                <th>Reserved</th>
                <th>Available</th>
                <th>Correct the count</th>
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((row) => (
                <tr key={row.type + row.id}>
                  <td>
                    <strong>{row.title}</strong>
                    <br />
                    <small>
                      {row.type}, {row.sku}, vendor {row.vendorId}
                    </small>
                  </td>
                  <td>
                    {inr(row.pricing.selling / 100)}
                    <br /><small>entered {inr(row.price)}</small>
                  </td>
                  <td>{row.stock}</td>
                  <td>{row.reserved}</td>
                  <td>
                    <strong className={row.available > 0 ? '' : 'text-danger'}>{row.available}</strong>
                  </td>
                  <td>
                    <form
                      className="d-flex gap-2 flex-wrap"
                      onSubmit={(event) => save(event, row)}
                    >
                      <input
                        className="form-control"
                        style={{ width: 110 }}
                        name="stock"
                        aria-label="New physical stock"
                        type="number"
                        min={row.reserved}
                        max="1000000"
                        required
                        defaultValue={row.stock}
                      />
                      <input
                        className="form-control"
                        style={{ width: 180 }}
                        name="reason"
                        aria-label="Adjustment reason"
                        minLength="3"
                        maxLength="500"
                        placeholder="Reason for the change"
                        required
                      />
                      <button className="btn btn-outline-primary">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {data?.total > 0 && <Pagination page={page} total={data.total} perPage={20} onPage={setPage} />}
    </>
  );
}
