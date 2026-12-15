import { resourceEndpoint } from '../shared/apiEndpoints.js';
import { useState } from "react";
import { Link, useSearchParams, useLocation, useOutletContext } from "react-router-dom";
import { api } from "../api.js";
import {
  useData,
  Loading,
  Message,
  ImagePreview,
  Pagination,
} from "../components/Common.jsx";

// Shared table for categories, products, artists and stories.
export default function CatalogList({ module }) {
  const { account } = useOutletContext() || {};
  const isSuperadmin = account?.role === "superadmin";
  const superadminOnlyStatus = ["artist_profiles", "artist_stories", "art_products", "craft_products"].includes(module);
  const [query, setQuery] = useSearchParams();
  const page = Number(query.get("page")) || 1;
  const { data, error, loading, reload } = useData(resourceEndpoint('catalog', module) + "?page=" + (page));
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState(useLocation().state?.message || "");
  const [busy, setBusy] = useState(false);
  async function changeStatus(row, forcedStatus) {
    setActionError("");
    setMessage("");
    setBusy(true);
    try {
      const nextStatus = forcedStatus ?? (row.status ? "0" : "1");
      const result = await api(resourceEndpoint('catalog', module, 'status', { id: row.id }), "POST", {
        status: nextStatus,
      });
      setMessage(result.message);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return (
      <>
        <Message error={actionError} message={message} />
        <Loading loading={loading} error={error} />
      </>
    );
  const product = data.config.nameField === "product_name";
  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-0">{data.title}</h1>
        </div>
        {data.canCreate !== false && (
          <Link to={`/${module}/create`} className="btn btn-primary">
            + Create new
          </Link>
        )}
      </div>
      <Message error={actionError} message={message} />
      {data.canCreate === false && (
        <p className="text-secondary">
          Your account already has an artist profile. Use Edit to update it.
        </p>
      )}
      <div className="card">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: 80 }}>ID</th>
                <th>Name</th>
                <th style={{ width: 96 }}>Image</th>
                {product && (
                  <>
                    <th>Dimensions</th>
                    <th>Contact</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Stock</th>
                  </>
                )}
                <th style={{ width: 120 }}>Status</th>
                <th className="text-end" style={{ width: 190 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td className="admin-table-id">#{row.id}</td>
                  <td className="fw-semibold">{row[data.config.nameField]}</td>
                  <td>
                    <ImagePreview
                      src={row.image_one || row.portrait}
                      label={row[data.config.nameField]}
                    />
                  </td>
                  {product && (
                    <>
                      <td className="small text-secondary">{row.size || row.Size || "—"}</td>
                      <td className="small">{row.contactPhone || row.additional_information?.contactPhone || "—"}</td>
                      <td className="text-secondary small">{row.sku}</td>
                      <td className="fw-medium">₹{row.price}</td>
                      <td>{row.stock}</td>
                    </>
                  )}
                  <td>
                    {row.pendingApproval ? (
                      <span className="badge bg-warning-subtle text-warning-emphasis rounded-pill px-2 py-1">
                        Pending Approval
                      </span>
                    ) : (
                      <span
                        className={`admin-status-pill ${row.status ? "admin-status-pill--success" : "admin-status-pill--muted"}`}
                      >
                        {row.status ? "Active" : !isSuperadmin && module === "artist_stories" ? "Pending Approval" : "Inactive"}
                      </span>
                    )}
                  </td>
                  <td className="admin-table-actions text-end">
                    <div className="d-inline-flex align-items-center gap-2">
                      <Link
                        className="btn btn-sm btn-outline-primary"
                        to={`/${module}/${row.id}/edit`}
                      >
                        Edit
                      </Link>
                      {(!superadminOnlyStatus || isSuperadmin) && (
                        <>
                          {module === "artist_profiles" && row.pendingApproval && row.status && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              disabled={busy}
                              onClick={() => changeStatus(row, "1")}
                            >
                              Approve Profile
                            </button>
                          )}
                          <button
                            type="button"
                            className={`btn btn-sm ${row.status ? "btn-outline-danger" : "btn-outline-success"}`}
                            disabled={busy}
                            onClick={() => changeStatus(row)}
                          >
                            {row.status ? "Deactivate" : "Activate"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!data.rows.length && (
                <tr>
                  <td colSpan={product ? 10 : 5} className="text-center text-secondary py-5">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          page={data.page}
          total={data.total}
          pages={data.pages}
          onPage={(value) => setQuery({ page: String(value) })}
        />
      </div>
    </>
  );
}
