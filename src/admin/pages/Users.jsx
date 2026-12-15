import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import {
  useData,
  Loading,
  Message,
  Pagination,
} from "../components/Common.jsx";

const ROLE_NAME = {
  buyer: "Art lover",
  artist: "Artist",
  organiser: "Organiser",
};

export default function Users() {
  const [query, setQuery] = useSearchParams();
  const page = Number(query.get("page")) || 1;
  const status = query.get("status") || "";
  const { data, loading, error, reload } = useData(
    ADMIN_ENDPOINTS.USERS + "?page=" + (page) + "&status=" + (encodeURIComponent(status)),
  );
  const roleSwitchData = useData(ADMIN_ENDPOINTS.USER_ROLE_REQUESTS);
  const vendorKycData = useData(ADMIN_ENDPOINTS.VENDOR_KYCS);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [roleNotes, setRoleNotes] = useState({});
  const [kycNotes, setKycNotes] = useState({});
  async function update(id, value) {
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      const result = await api(endpoint(ADMIN_ENDPOINTS.USERS_BY_ID_STATUS, { id: id }), "POST", {
        status: value,
      });
      setMessage(result.message);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function reviewSwitch(userId, nextStatus) {
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      const result = await api(
        endpoint(ADMIN_ENDPOINTS.USER_ROLE_REQUEST_REVIEW, { id: userId }),
        "POST",
        { status: nextStatus, adminNote: roleNotes[userId] || "" },
      );
      setMessage(result.message);
      reload();
      roleSwitchData.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function reviewKyc(adminId, nextStatus) {
    setBusy(true);
    setMessage("");
    setActionError("");
    try {
      const result = await api(
        endpoint(ADMIN_ENDPOINTS.VENDOR_KYC_REVIEW, { id: adminId }),
        "POST",
        { status: nextStatus, adminNote: kycNotes[adminId] || "" },
      );
      setMessage(result.message);
      reload();
      roleSwitchData.reload();
      vendorKycData.reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h1 className="admin-title">User Approval</h1>
      <div className="mb-3">
        <label htmlFor="filter" className="form-label">
          Filter by status
        </label>
        <select
          id="filter"
          className="form-select w-auto"
          value={status}
          onChange={(event) =>
            setQuery({ status: event.target.value, page: "1" })
          }
        >
          <option value="">All</option>
          <option>PENDING</option>
          <option>APPROVED</option>
          <option>REJECTED</option>
        </select>
      </div>
      <Message message={message} error={actionError} />
      {!data ? (
        <Loading loading={loading} error={error} />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.name}</td>
                    <td>{row.email}</td>
                    <td>{row.phone || "—"}</td>
                    <td>{row.role}</td>
                    <td>
                      <select
                        aria-label={`Status for ${row.name}`}
                        className="form-select form-select-sm"
                        disabled={busy}
                        value={row.status}
                        onChange={(event) => update(row.id, event.target.value)}
                      >
                        <option>PENDING</option>
                        <option>APPROVED</option>
                        <option>REJECTED</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {!data.rows.length && (
                  <tr>
                    <td colSpan="6" className="text-center py-4">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.page}
            total={data.total}
            onPage={(value) => setQuery({ status, page: String(value) })}
          />
        </div>
      )}

      <div className="mt-5">
        <h2 className="h4 fw-bold mb-1">Vendor / Artist / Organiser KYC Verification</h2>
        <p className="text-secondary small mb-3">
          Verify Aadhar, PAN, Company/Shop, GST, Phone, Address, and ID uploads before activating Vendor Panel access.
        </p>
        {!vendorKycData.data ? (
          <Loading loading={vendorKycData.loading} error={vendorKycData.error} />
        ) : (
          <div className="card">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Vendor / Account</th>
                    <th>Business &amp; Contact</th>
                    <th>Aadhar &amp; PAN</th>
                    <th>Documents</th>
                    <th>Status</th>
                    <th style={{ minWidth: 240 }}>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorKycData.data.rows.map((kycRow) => (
                    <tr key={kycRow.adminId}>
                      <td>
                        <div className="fw-semibold">{kycRow.fullName || kycRow.username}</div>
                        <div className="small text-secondary">@{kycRow.username} · {kycRow.email}</div>
                        <span className="badge text-bg-light mt-1">{ROLE_NAME[kycRow.roleRequested] || kycRow.roleRequested || "Vendor"}</span>
                      </td>
                      <td className="small">
                        <div className="fw-semibold">{kycRow.companyName || "—"}</div>
                        <div>Phone: {kycRow.phone || "—"}</div>
                        {kycRow.gstNumber && <div>GST: {kycRow.gstNumber}</div>}
                        <div className="text-secondary">{kycRow.address || ""}</div>
                      </td>
                      <td className="small">
                        <div>Aadhar: <strong>{kycRow.aadharNumber || "—"}</strong></div>
                        <div>PAN: <strong>{kycRow.panNumber || "—"}</strong></div>
                      </td>
                      <td>
                        <div className="d-flex flex-column gap-1 small">
                          {kycRow.aadharImage ? (
                            <a href={kycRow.aadharImage} target="_blank" rel="noreferrer">View Aadhar Card</a>
                          ) : (
                            <span className="text-secondary">No Aadhar uploaded</span>
                          )}
                          {kycRow.panImage ? (
                            <a href={kycRow.panImage} target="_blank" rel="noreferrer">View PAN Card</a>
                          ) : (
                            <span className="text-secondary">No PAN uploaded</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            kycRow.status === "APPROVED"
                              ? "text-bg-success"
                              : kycRow.status === "REJECTED"
                                ? "text-bg-danger"
                                : "text-bg-warning"
                          }`}
                        >
                          {kycRow.status}
                        </span>
                        {kycRow.adminNote && (
                          <div className="small text-secondary mt-1">Note: {kycRow.adminNote}</div>
                        )}
                      </td>
                      <td>
                        {kycRow.status === "PENDING" ? (
                          <div className="d-flex flex-column gap-2">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Optional verification note"
                              value={kycNotes[kycRow.adminId] || ""}
                              onChange={(e) =>
                                setKycNotes((prev) => ({ ...prev, [kycRow.adminId]: e.target.value }))
                              }
                            />
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                disabled={busy}
                                onClick={() => reviewKyc(kycRow.adminId, "APPROVED")}
                              >
                                Approve KYC
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busy}
                                onClick={() => reviewKyc(kycRow.adminId, "REJECTED")}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="small text-secondary">{kycRow.status === "NOT_SUBMITTED" ? "Awaiting KYC form" : "Reviewed"}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!vendorKycData.data.rows.length && (
                    <tr>
                      <td colSpan="6" className="text-center text-secondary py-4">
                        No vendor KYC registrations yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5">
        <h2 className="h4 fw-bold mb-1">Profile Switch Requests (Art lover → Artist / Organiser)</h2>
        <p className="text-secondary small mb-3">
          Art lovers who apply to become an Artist or Organiser only gain publishing access after approval here.
        </p>
        {!roleSwitchData.data ? (
          <Loading loading={roleSwitchData.loading} error={roleSwitchData.error} />
        ) : (
          <div className="card">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Requested Profile</th>
                    <th>Application Note</th>
                    <th>Status</th>
                    <th style={{ minWidth: 240 }}>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {roleSwitchData.data.rows.map((reqRow) => (
                    <tr key={reqRow.userId}>
                      <td>
                        <div className="fw-semibold">{reqRow.userName}</div>
                        <div className="small text-secondary">{reqRow.userEmail}</div>
                      </td>
                      <td>
                        <span className="badge text-bg-light me-1">{ROLE_NAME[reqRow.currentRole] || reqRow.currentRole}</span>
                        →{" "}
                        <span className="badge text-bg-primary">{ROLE_NAME[reqRow.requestedRole] || reqRow.requestedRole}</span>
                      </td>
                      <td className="small">{reqRow.note}</td>
                      <td>
                        <span
                          className={`badge ${
                            reqRow.status === "PENDING"
                              ? "text-bg-warning"
                              : reqRow.status === "APPROVED"
                                ? "text-bg-success"
                                : "text-bg-danger"
                          }`}
                        >
                          {reqRow.status}
                        </span>
                        {reqRow.adminNote && (
                          <div className="small text-secondary mt-1">Note: {reqRow.adminNote}</div>
                        )}
                      </td>
                      <td>
                        {reqRow.status === "PENDING" ? (
                          <div className="d-flex flex-column gap-2">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Optional note"
                              value={roleNotes[reqRow.userId] || ""}
                              onChange={(e) =>
                                setRoleNotes((prev) => ({ ...prev, [reqRow.userId]: e.target.value }))
                              }
                            />
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                disabled={busy}
                                onClick={() => reviewSwitch(reqRow.userId, "APPROVED")}
                              >
                                Approve Switch
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busy}
                                onClick={() => reviewSwitch(reqRow.userId, "REJECTED")}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="small text-secondary">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!roleSwitchData.data.rows.length && (
                    <tr>
                      <td colSpan="5" className="text-center text-secondary py-4">
                        No profile switch requests yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
