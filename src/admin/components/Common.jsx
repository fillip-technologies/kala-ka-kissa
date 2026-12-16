import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Load API data again when page/filter changes. Ignore stale requests.
export function useData(path) {
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const validPath = typeof path === 'string' && path.startsWith('/');

  useEffect(() => {
    if (!validPath) return;
    let current = true;
    api(path)
      .then((result) => {
        if (current) setResult({ path, reloadCount, data: result });
      })
      .catch((err) => {
        if (current) setFailure({ path, reloadCount, message: err.message });
      });
    return () => {
      current = false;
    };
  }, [path, reloadCount, validPath]);
  function reload() {
    setReloadCount((n) => n + 1);
  }
  const data =
    validPath && result?.path === path && result?.reloadCount === reloadCount ? result.data : null;
  const error =
    !validPath ? 'This page has an invalid API endpoint. Please contact support.' :
    !data && failure?.path === path && failure?.reloadCount === reloadCount
      ? failure.message
      : '';
  return { data, error, loading: !data && !error, reload };
}
export function Loading({ loading, error }) {
  if (error)
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  if (loading) return <div className="text-secondary py-3">Loading...</div>;
  return null;
}
export function Message({ error, message }) {
  return (
    <>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}
    </>
  );
}
export function ImagePreview({ src, label = '', className = '' }) {
  const [failedSrc, setFailedSrc] = useState('');
  if (!src || failedSrc === src) {
    return (
      <span
        className={`admin-preview-fallback ${className}`.trim()}
        role="img"
        aria-label={label ? `${label} (no image)` : 'No image'}
        title={label || 'No image'}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 16-5-5L5 20" />
        </svg>
      </span>
    );
  }
  return (
    <img
      className={`admin-preview ${className}`.trim()}
      src={src}
      alt={label || 'Preview'}
      onError={() => setFailedSrc(src)}
    />
  );
}

export function Pagination({ page, total, pages, onPage }) {
  const last = pages || Math.max(1, Math.ceil(total / 10));
  return (
    <div className="card-footer d-flex align-items-center justify-content-between gap-2 flex-wrap">
      <span className="text-secondary">
        {total} records · Page {page} of {last}
      </span>
      <div className="btn-group">
        <button
          className="btn btn-outline-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        <button
          className="btn btn-outline-secondary btn-sm"
          disabled={page >= last}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
