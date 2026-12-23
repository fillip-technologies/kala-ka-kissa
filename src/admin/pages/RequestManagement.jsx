import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Pagination } from '../components/Common.jsx';
import { ADMIN_ENDPOINTS as A, endpoint } from '../shared/apiEndpoints.js';
import RequestReviewPanel from '../components/RequestReviewPanel.jsx';
import { dateLabel, statusLabel, statusTone, timeLabel } from '../utils/dashboardFormat.js';

const emptyType = { code: '', name: '', kind: 'SELL', description: '', active: true };
export default function RequestManagement({ section = 'requests', create = false }) {
  const [searchParams] = useSearchParams();
  const selectedType = searchParams.get('typeId') || '';
  const tab = section;
  const navigate = useNavigate();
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
  function close() {
    setSelected(null);
    setMessage('');
    // Forget a deep-linked request, so reopening the list shows the list.
    if (requestId) navigate('/requests', { replace: true });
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
      {!selected && (
        <div className="page-head">
          <h1 className="admin-title">
            {tab !== 'types' ? 'Customer requests' : create ? 'Create request type' : 'Request types'}
          </h1>
          {create ? (
            <Link className="btn btn-outline-secondary" to="/request-types">Back to request types</Link>
          ) : tab === 'types' && (
            <Link className="btn btn-primary" to="/request-types/create">Create request type</Link>
          )}
        </div>
      )}
      {incompleteDates && (
        <p className="alert alert-info">
          Select both From and To dates to apply a custom range.
        </p>
      )}
      {error && <p className="alert alert-danger">{error}</p>}
      {message && <p className="alert alert-success">{message}</p>}
      {tab === 'requests' && selected ? (
        <RequestReviewPanel request={selected} note={note} setNote={setNote} busy={busy} onReview={review} onClose={close} />
      ) : tab === 'requests' ? (
        <>
          <div className="filters">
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
                    <option key={status} value={status}>{statusLabel(status)}</option>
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
                  <th>Request</th>
                  <th>Customer</th>
                  <th>Type / category</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th><span className="visually-hidden">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong className="request-reference">{row.displayReference || row.reference}</strong>
                      <time className="request-date" dateTime={row.createdAt}>{dateLabel(row.createdAt)}, {timeLabel(row.createdAt)}</time>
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
                      <span className={`admin-status-pill admin-status-pill--${statusTone(row.status)}`}>{statusLabel(row.status)}</span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary" onClick={() => open(row)}>
                        {row.status === 'PENDING' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
                {!data.rows.length && (
                  <tr>
                    <td colSpan="6" className="table-empty">No requests match these filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
            <Pagination page={data.page} total={data.total} onPage={(page) => setFilter((previous) => ({ ...previous, page }))} />
          </div>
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
