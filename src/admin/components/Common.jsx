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
  if (loading) return <div className="text-secondary py-3">Loading…</div>;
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

// First, last and the pages around the current one; null marks a gap.
function pageNumbers(page, last) {
  const near = [1, page - 1, page, page + 1, last].filter((n) => n >= 1 && n <= last);
  const shown = [...new Set(near)].sort((a, b) => a - b);
  return shown.flatMap((n, i) => {
    const gap = i ? n - shown[i - 1] : 1;
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : [null, n];
  });
}

// The one pager for every admin list. `perPage` must match the page size of the API.
export function Pagination({ page: requested, total, pages, perPage = 10, onPage }) {
  const last = pages || Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Number(requested), last);
  // After the last record of the last page is removed, step back to a page that exists.
  useEffect(() => {
    if (Number(requested) > last) onPage(last);
    // onPage changes on every render; only a new page or total matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested, last]);

  function go(next) {
    window.scrollTo(0, 0);
    onPage(next);
  }
  const button = 'btn btn-outline-secondary btn-sm';

  return (
    <div className="pager">
      <span>
        {last > 1
          ? `Showing ${(page - 1) * perPage + 1} to ${Math.min(page * perPage, total)} of ${total}`
          : `${total} ${total === 1 ? 'record' : 'records'}`}
      </span>
      {last > 1 && (
        <nav aria-label="Pages">
          <button type="button" className={button} disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
          {pageNumbers(page, last).map((n, i) => n === null
            ? <span key={`gap-${i}`} aria-hidden="true">…</span>
            : <button type="button" key={n} className={`${button}${n === page ? ' is-active' : ''}`} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => n !== page && go(n)}>{n}</button>)}
          <button type="button" className={button} disabled={page >= last} onClick={() => go(page + 1)}>Next</button>
        </nav>
      )}
    </div>
  );
}
