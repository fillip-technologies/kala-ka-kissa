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

import { inr } from "../utils/dashboardFormat.js";

const CREATE_LABELS = {
  art_products: "Add painting",
  craft_products: "Add craft",
  artist_profiles: "Add artist",
  artist_stories: "Add story",
  art_category: "Add category",
  craft_categories: "Add category",
};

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
            {CREATE_LABELS[module] || "Add new"}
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
                <th>{product ? "Product" : "Name"}</th>
                {product && (
                  <>
                    <th className="text-end">Price</th>
                    <th className="text-end">Stock</th>
                    <th>Contact</th>
                  </>
                )}
                <th>Status</th>
                <th><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="work">
                      {!module.includes("categor") && (
                        <ImagePreview src={row.image_one || row.portrait} label={row[data.config.nameField]} />
                      )}
                      <div>
                        <Link className="row-title" to={`/${module}/${row.id}/edit`}>{row[data.config.nameField]}</Link>
                        <small>{product ? [row.size || row.Size, row.sku].filter(Boolean).join(", ") : `No. ${row.id}`}</small>
                      </div>
                    </div>
                  </td>
                  {product && (
                    <>
                      <td className="text-end text-nowrap">{inr(row.price)}</td>
                      <td className="text-end">{Number(row.stock) === 0 ? <span className="text-danger">Sold out</span> : row.stock}</td>
                      <td className="text-nowrap">{row.contactPhone || row.additional_information?.contactPhone || "—"}</td>
                    </>
                  )}
                  <td>
                    {row.pendingApproval ? (
                      <span className="admin-status-pill admin-status-pill--warning">
                        Waiting for approval
                      </span>
                    ) : (
                      <span
                        className={`admin-status-pill ${row.status ? "admin-status-pill--success" : "admin-status-pill--muted"}`}
                      >
                        {row.status ? "Active" : !isSuperadmin && module === "artist_stories" ? "Waiting for approval" : "Inactive"}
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
                  <td colSpan={product ? 6 : 3} className="text-center text-secondary py-5">
                    Nothing here yet.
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
