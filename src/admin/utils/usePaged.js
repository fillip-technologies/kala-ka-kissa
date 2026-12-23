import { useState } from 'react';

// Pages a list that is already fully loaded in the browser.
// Pass the filters as `resetKey`, so changing one goes back to page 1.
// Use: const paged = usePaged(rows, 10, filter); show paged.rows, then <Pagination {...paged.pager} />
export function usePaged(rows, perPage = 10, resetKey = '') {
  const [state, setState] = useState({ page: 1, resetKey });
  const last = Math.max(1, Math.ceil(rows.length / perPage));
  const page = state.resetKey === resetKey ? Math.min(state.page, last) : 1;
  return {
    rows: rows.slice((page - 1) * perPage, page * perPage),
    pager: { page, total: rows.length, perPage, onPage: (next) => setState({ page: next, resetKey }) },
  };
}
