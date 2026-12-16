import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { ADMIN_ENDPOINTS as A, endpoint } from '../shared/apiEndpoints.js';
import { dateLabel, timeLabel } from '../utils/dashboardFormat.js';

const emptyType = { code: '', name: '', kind: 'SELL', description: '', active: true };
export default function RequestManagement({ section = 'requests', create = false }) {
  const [searchParams] = useSearchParams();
  const selectedType = searchParams.get('typeId') || '';
  const tab = section;
  const navigate = useNavigate();
  function setTab(value) {
    navigate(value === 'types' ? '/request-types' : '/requests');
  }
  const [types, setTypes] = useState([]),
    [kinds, setKinds] = useState([]);
  const [options, setOptions] = useState({ categories: { painting: [], craft: [] } });
  const [filter, setFilter] = useState({
    status: searchParams.get('status') === 'ALL' ? '' : searchParams.get('status') || 'PENDING',
    typeId: selectedType,
    categoryKind: '',
    categoryId: '',
    from: '',
    to: '',
    page: 1,
  });
  const [data, setData] = useState({ rows: [], total: 0, page: 1 });
  const [selected, setSelected] = useState(null),
    [note, setNote] = useState('');
  const [form, setForm] = useState(emptyType),
    [editing, setEditing] = useState(null);
  const [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const incompleteDates = Boolean(filter.from) !== Boolean(filter.to);
  const query = new URLSearchParams(
    Object.entries(filter).filter(([, value]) => value !== ''),
  ).toString();

  useEffect(() => {
    let active = true;
    api(A.REQUEST_TYPES)
      .then((result) => {
        if (active) {
          setTypes(result.rows);
          setKinds(result.kinds);
        }
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    api(A.REQUEST_OPTIONS)
      .then((result) => {
        if (active) setOptions(result);
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (incompleteDates || tab !== 'requests') return;
    let active = true;
    api(A.REQUESTS + '?' + query)
      .then((result) => {
        if (active) {
          setData(result);
          setError('');
        }
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [query, refresh, incompleteDates, tab]);

  const requestId = searchParams.get('requestId');
  useEffect(() => {
    if (!requestId || !/^\d+$/.test(requestId)) return;
    let active = true;
    api(endpoint(A.REQUEST_BY_ID, { id: requestId }))
      .then(result => { if (active) setSelected(result.row); })
      .catch(error => { if (active) setError(error.message); });
    return () => { active = false; };
  }, [requestId]);

  function changeFilter(name, value) {
    setFilter((previous) => ({
      ...previous,
      [name]: value,
      page: 1,
      ...(name === 'categoryKind' ? { categoryId: '' } : {}),
    }));
  }
  async function open(row) {
    try {
      setSelected((await api(endpoint(A.REQUEST_BY_ID, { id: row.id }))).row);
      setNote('');
      setError('');
    } catch (error) {
      setError(error.message);
    }
  }
  async function review(status) {
    setBusy(true);
    setError('');
    try {
      const result = await api(endpoint(A.REQUEST_REVIEW, { id: selected.id }), 'POST', {
        status,
        note,
        version: selected.version,
      });
      setSelected(result.row);
      setMessage(result.message);
      setRefresh((value) => value + 1);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function saveType(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api(
        editing ? endpoint(A.REQUEST_TYPE_BY_ID, { id: editing }) : A.REQUEST_TYPES,
        editing ? 'PUT' : 'POST',
        form,
      );
      setMessage(result.message);
      window.dispatchEvent(new Event('kkk-request-types-updated'));
      setForm(emptyType);
      setEditing(null);
      setRefresh((value) => value + 1);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  const categories = options.categories[filter.categoryKind] || [];
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="admin-title mb-0">
          {tab === 'types'
            ? (create ? 'Create request type' : 'Manage request types')
            : 'Customer requests & approvals'}
        </h1>
        {create ? (
          <Link className="btn btn-outline-secondary" to="/request-types">Back to request types</Link>
        ) : (
          <Link className="btn btn-primary" to="/request-types/create">+ Create request type</Link>
        )}
      </div>
      <p className="text-secondary">
        Each submission needs its own review. Approving a request does not grant permanent
        seller/vendor access.
      </p>
      <div className="nav nav-tabs mb-3">
        <button
          className={'nav-link ' + (tab === 'requests' ? 'active' : '')}
          onClick={() => setTab('requests')}
        >
          Requests
        </button>
        <button
          className={'nav-link ' + (tab === 'types' ? 'active' : '')}
          onClick={() => setTab('types')}
        >
          Request types
        </button>
      </div>
      {incompleteDates && (
        <p className="alert alert-info">
          Select both From and To dates to apply a custom range.
        </p>
      )}
      {error && <p className="alert alert-danger">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}
      {tab === 'requests' ? (
        <>
          <div className="card card-body mb-3">
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">Request type</label>
                <select
                  className="form-select"
                  value={filter.typeId}
                  onChange={(event) => changeFilter('typeId', event.target.value)}
                >
                  <option value="">All types</option>
                  {types.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={filter.status}
                  onChange={(event) => changeFilter('status', event.target.value)}
                >
                  <option value="">All</option>
                  {['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label">Category group</label>
                <select
                  className="form-select"
                  value={filter.categoryKind}
                  onChange={(event) => changeFilter('categoryKind', event.target.value)}
                >
                  <option value="">All</option>
                  <option value="painting">Painting</option>
                  <option value="craft">Craft</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  disabled={!['painting', 'craft'].includes(filter.categoryKind)}
                  value={filter.categoryId}
                  onChange={(event) => changeFilter('categoryId', event.target.value)}
                >
                  <option value="">All categories</option>
                  {categories.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.category_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">From (India date)</label>
                <input
                  className="form-control"
                  type="date"
                  value={filter.from}
                  onChange={(event) => changeFilter('from', event.target.value)}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">To (inclusive)</label>
                <input
                  className="form-control"
                  type="date"
                  value={filter.to}
                  onChange={(event) => changeFilter('to', event.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="card table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Request / date (IST)</th>
                  <th>Customer</th>
                  <th>Type / category</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, index) => (
                  <tr key={row.id}>
                    <td className="admin-table-id">{(data.page - 1) * 10 + index + 1}</td>
                    <td>
                      <strong className="request-reference">{row.displayReference || row.reference}</strong>
                      <time className="request-date" dateTime={row.createdAt}>{dateLabel(row.createdAt)} · {timeLabel(row.createdAt)}</time>
                    </td>
                    <td>
                      {row.user?.name}
                      <br />
                      <small>{row.user?.email}</small>
                    </td>
                    <td>
                      {row.typeSnapshot.name}
                      <br />
                      <small>{row.payload.categoryName || row.categoryKind}</small>
                    </td>
                    <td>{row.title}</td>
                    <td>
                      <span
                        className={
                          'badge ' +
                          (row.status === 'APPROVED'
                            ? 'bg-success'
                            : row.status === 'REJECTED'
                              ? 'bg-danger'
                              : 'bg-secondary')
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-primary" onClick={() => open(row)}>
                        Review / history
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.rows.length && (
                  <tr>
                    <td colSpan="7">No requests match these filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="card-footer d-flex justify-content-between">
              <span>
                {data.total} requests · Page {data.page}
              </span>
              <div>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  disabled={data.page <= 1}
                  onClick={() =>
                    setFilter((previous) => ({ ...previous, page: previous.page - 1 }))
                  }
                >
                  Previous
                </button>
                <button
                  className="btn btn-outline-secondary btn-sm"
                  disabled={data.page * 10 >= data.total}
                  onClick={() =>
                    setFilter((previous) => ({ ...previous, page: previous.page + 1 }))
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </div>
          {selected && (
            <section className="card card-body mt-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <span className="request-reference">{selected.displayReference || selected.reference}</span>
                  <h2 className="h5 mb-0">
                    {selected.title} · {selected.status}
                  </h2>
                </div>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
              </div>
              <p style={{ whiteSpace: 'pre-wrap' }}>{selected.message}</p>
              <div className="row g-3 mb-3 bg-light p-3 rounded">
                <div className="col-md-4">
                  <small className="text-secondary d-block">Uploader Contact Number</small>
                  <strong>{selected.payload?.contactPhone || '—'}</strong>
                </div>
                {selected.payload?.size && (
                  <div className="col-md-4">
                    <small className="text-secondary d-block">Dimensions / Size</small>
                    <strong>{selected.payload.size}</strong>
                  </div>
                )}
                {selected.payload?.material && (
                  <div className="col-md-4">
                    <small className="text-secondary d-block">Material / Medium</small>
                    <strong>{selected.payload.material}</strong>
                  </div>
                )}
              </div>
              <dl>
                {Object.entries(selected.payload)
                  .filter(
                    ([key]) =>
                      !['images', 'consent', 'publishedProductType', 'publishedProductId', 'contactPhone', 'size', 'material'].includes(key),
                  )
                  .map(([key, value]) => (
                    <div key={key}>
                      <dt>{key}</dt>
                      <dd style={{ whiteSpace: 'pre-wrap' }}>{String(value)}</dd>
                    </div>
                  ))}
              </dl>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {selected.payload.images?.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    <img
                      src={url}
                      alt="Submitted artwork"
                      style={{ width: 120, height: 100, objectFit: 'contain' }}
                    />
                  </a>
                ))}
              </div>
              {selected.listing && (
                <div className="alert alert-success d-flex justify-content-between align-items-center">
                  <span>
                    Published in Shop {selected.listing.productType === 'painting' ? 'Paintings' : 'Crafts'} · ₹
                    {selected.listing.price} · Stock {selected.listing.stock}
                  </span>
                  <a
                    className="btn btn-sm btn-outline-success"
                    href={selected.listing.publicPath}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View product
                  </a>
                </div>
              )}
              {selected.status === 'PENDING' && (
                <>
                  <label className="form-label">
                    Review note (shown to customer; minimum 10 characters when rejecting)
                  </label>
                  <textarea
                    className="form-control mb-3"
                    value={note}
                    maxLength={2000}
                    onChange={(event) => setNote(event.target.value)}
                  />
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-success"
                      disabled={busy}
                      onClick={() => review('APPROVED')}
                    >
                      Approve this request
                    </button>
                    <button
                      className="btn btn-danger"
                      disabled={busy || note.trim().length < 10}
                      onClick={() => review('REJECTED')}
                    >
                      Reject this request
                    </button>
                  </div>
                </>
              )}
              <h3 className="h6 mt-3">Review history</h3>
              {selected.reviews.length ? (
                selected.reviews.map((review, index) => (
                  <p key={index}>
                    {review.status} ·{' '}
                    {new Date(review.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    <br />
                    {review.note}
                  </p>
                ))
              ) : (
                <p>No decision yet.</p>
              )}
            </section>
          )}
        </>
      ) : (
        <div className="row g-3">
          {/* Manage shows the list. Create is a separate page with only a blank form. */}
          {!create && <div className={editing ? 'col-lg-7' : 'col-12'}>
            <div className="card table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name / code</th>
                    <th>Type</th>
                    <th>Active</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {types.map((type) => (
                    <tr key={type.id}>
                      <td>
                        {type.name}
                        <br />
                        <small>{type.code}</small>
                      </td>
                      <td>{type.kind}</td>
                      <td>{type.active ? 'Yes' : 'No'}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            setEditing(type.id);
                            setForm({
                              code: type.code,
                              name: type.name,
                              kind: type.kind,
                              description: type.description,
                              active: type.active,
                            });
                          }}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>}
          {(create || editing) && <div className={create ? 'col-lg-7' : 'col-lg-5'}>
            <form className="card card-body" onSubmit={saveType} id="create-request-type">
              <h2 className="h5">{editing ? 'Edit request type' : 'Create request type'}</h2>
              <label className="form-label">Code (permanent)</label>
              <input
                className="form-control mb-2"
                required
                maxLength={80}
                autoFocus={create}
                disabled={!!editing}
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
              />
              <label className="form-label">Name</label>
              <input
                className="form-control mb-2"
                required
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              <label className="form-label">Type</label>
              <select
                className="form-select mb-2"
                value={form.kind}
                onChange={(event) => setForm({ ...form, kind: event.target.value })}
              >
                {kinds.map((kind) => (
                  <option key={kind}>{kind}</option>
                ))}
              </select>
              <label className="form-label">Description</label>
              <textarea
                className="form-control mb-2"
                maxLength={1000}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
              <label className="form-check mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) => setForm({ ...form, active: event.target.checked })}
                />
                <span className="form-check-label">Accept new requests</span>
              </label>
              <button className="btn btn-primary" disabled={busy}>
                Save type
              </button>
              {editing && (
                <button
                  type="button"
                  className="btn btn-outline-secondary mt-2"
                  onClick={() => {
                    setEditing(null);
                    setForm(emptyType);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </form>
          </div>}
        </div>
      )}
    </>
  );
}
