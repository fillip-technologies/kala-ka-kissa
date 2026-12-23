import { Link } from 'react-router-dom';
import { ADMIN_ENDPOINTS, adminApiUrl, endpoint } from '../shared/apiEndpoints.js';
import ContentTable from '../components/ContentTable.jsx';
import OpportunityTabs from '../components/OpportunityTabs.jsx';
import { typeName } from '../config/opportunityLabels.js';
import { formatDay, isPast } from '../utils/days.js';

// Every opportunity, published or not. Add and Edit open OpportunityForm.

function Applications({ row }) {
  const count = row._count?.applications ?? 0;
  if (!count) return row.applyVia === 'external' ? <span className="text-secondary">Organiser&rsquo;s site</span> : 0;
  return (
    <>
      {count}
      <div>
        <a className="text-nowrap" href={adminApiUrl(endpoint(ADMIN_ENDPOINTS.SITE_OPPORTUNITIES_BY_ID_APPLICATIONS_EXPORT, { id: row.id }))} aria-label={`Download applications for ${row.title} as Excel`}>
          Download Excel
        </a>
      </div>
    </>
  );
}

const COLUMNS = [
  { label: 'Last date', cell: (row) => <div className="text-nowrap">{formatDay(row.deadline)}{isPast(row.deadline) && <div className="text-danger">Closed</div>}</div> },
  { label: 'Applications', cell: (row) => <Applications row={row} /> },
];

export default function OpportunityList() {
  return (
    <>
      <OpportunityTabs current="all">
        <Link className="btn btn-primary" to="/site/opportunities/edit/new">Add opportunity</Link>
      </OpportunityTabs>
      <ContentTable
        section="opportunities"
        heading="Opportunity"
        note={(row) => `${typeName(row.type)} by ${row.organiser}, ${row.location}`}
        columns={COLUMNS}
        empty="No opportunities yet. Use “Add opportunity” to create the first one."
      />
    </>
  );
}
