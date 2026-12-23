import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { resourceEndpoint } from '../shared/apiEndpoints.js';
import { api } from '../api.js';
import { useData, Loading, Message, ImagePreview, Pagination } from './Common.jsx';

// The list used for opportunities, events, podcasts and news.
//   section  name in ADMIN_RESOURCES.site, also used in the page address
//   heading  first column title; note(row) is the grey line under each title
//   columns  [{ label, cell(row) }] between the title and "On website"
export default function ContentTable({ section, heading, note, columns, empty }) {
  const { account } = useOutletContext() || {};
  const canPublish = account?.role === 'superadmin';
  const [query, setQuery] = useSearchParams();
  const { data, loading, error, reload } = useData(`${resourceEndpoint('site', section)}?page=${query.get('page') || 1}`);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const editUrl = (row) => `/site/${section}/edit/${row.id}`;

  async function run(row, action, done) {
    setBusy(true);
    setMessage('');
    setActionError('');
    try {
      await api(resourceEndpoint('site', section, action, { id: row.id }), 'POST');
      setMessage(`"${row.title}" ${done}.`);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function remove(row) {
    if (window.confirm(`Delete "${row.title}"? This cannot be undone.`)) run(row, 'delete', 'is deleted');
  }

  return (
    <>
      <Message message={message} error={actionError} />
      {!data ? <Loading loading={loading} error={error} /> : (
        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: 92 }}>Image</th>
                  <th style={{ minWidth: 220 }}>{heading}</th>
                  {columns.map(({ label }) => <th key={label}>{label}</th>)}
                  <th>On website</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.id}>
                    <td><ImagePreview src={row.cover || row.thumbnail} label={row.title} /></td>
                    <td>
                      <Link className="fw-semibold" to={editUrl(row)}>{row.title}</Link>
                      <div className="text-secondary">{note(row)}</div>
                      {row.vendorOwnerName && <div className="text-secondary">Submitted by {row.vendorOwnerName}</div>}
                    </td>
                    {columns.map(({ label, cell }) => <td key={label}>{cell(row)}</td>)}
                    <td className="text-nowrap">
                      <span className={`admin-status-pill admin-status-pill--${row.active ? 'success' : 'muted'}`}>{row.active ? 'Published' : 'Not published'}</span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <Link className="btn btn-sm btn-outline-primary" to={editUrl(row)} aria-label={`Edit ${row.title}`}>Edit</Link>
                        {canPublish && (
                          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={busy} onClick={() => run(row, 'toggle', row.active ? 'is removed from the website' : 'is now on the website')}>
                            {row.active ? 'Unpublish' : 'Publish'}
                          </button>
                        )}
                        <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => remove(row)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data.rows.length && (
                  <tr><td colSpan={columns.length + 4} className="text-center text-secondary py-5">{empty}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
        </div>
      )}
    </>
  );
}
