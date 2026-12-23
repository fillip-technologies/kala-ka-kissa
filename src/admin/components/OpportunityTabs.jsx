import { Link } from 'react-router-dom';
import { resourceEndpoint } from '../shared/apiEndpoints.js';
import { useData } from './Common.jsx';

const TABS = [
  { key: 'all', url: '/site/opportunities', label: 'All opportunities', help: 'Add, edit, publish or remove' },
  { key: 'applications', url: '/site/inbox/applications', label: 'Artists applying', help: 'Artists who want to join an opportunity' },
  { key: 'submissions', url: '/site/inbox/submissions', label: 'Opportunities to publish', help: 'Organisers who want theirs on the website' },
];

// Heading and tabs shared by the three opportunity pages. Change its `key` to refresh the counts.
export default function OpportunityTabs({ current, children }) {
  const waiting = {
    applications: useData(resourceEndpoint('inbox', 'applications') + '?status=PENDING').data?.total,
    submissions: useData(resourceEndpoint('inbox', 'submissions') + '?status=PENDING').data?.total,
  };
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="admin-title mb-0">Opportunities</h1>
        {children}
      </div>
      <nav className="inbox-kinds" aria-label="Opportunity pages">
        {TABS.map(({ key, url, label, help }) => (
          <Link key={key} to={url} className={key === current ? 'is-active' : ''} aria-current={key === current ? 'page' : undefined}>
            <strong>{label}</strong>
            {waiting[key] > 0 && <span className="admin-status-pill admin-status-pill--warning">{waiting[key]} pending</span>}
            <small>{help}</small>
          </Link>
        ))}
      </nav>
    </>
  );
}
