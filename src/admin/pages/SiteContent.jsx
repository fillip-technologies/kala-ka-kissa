import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';
// Beginner guide: useData reads JSON; api sends a form; reload refreshes the table.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData, Loading, Message } from '../components/Common.jsx';
import ContentTable from '../components/ContentTable.jsx';
import { formatDay, isPast } from '../utils/days.js';

const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const list = (...values) => values.filter(Boolean).join(', ');
const day = (value) => <span className="text-nowrap">{formatDay(value)}</span>;

function EventDates({ row }) {
  const last = row.endDate || row.startDate;
  return (
    <div className="text-nowrap">
      {formatDay(row.startDate)}
      {last !== row.startDate && <div>to {formatDay(last)}</div>}
      {isPast(last) && <div className="text-danger">Ended</div>}
    </div>
  );
}

function EventTickets({ row }) {
  if (!row.bookingEnabled) return row.price;
  return <>₹{Number(row.ticketPrice).toLocaleString('en-IN')}<div className={row.stock > 0 ? 'text-secondary' : 'text-danger'}>{row.stock > 0 ? `${row.stock} seats left` : 'Sold out'}</div></>;
}

// What each list shows. See components/ContentTable.jsx.
const SECTIONS = {
  events: {
    title: 'Exhibitions & events',
    add: 'Add event',
    heading: 'Event',
    note: (row) => capital(row.type),
    columns: [
      { label: 'Dates', cell: (row) => <EventDates row={row} /> },
      { label: 'Where', cell: (row) => list(row.venue, row.city) },
      { label: 'Tickets', cell: (row) => <EventTickets row={row} /> },
    ],
    empty: 'No events yet. Use “Add event” to create the first one.',
  },
  podcasts: {
    title: 'Street podcasts',
    add: 'Add podcast',
    heading: 'Podcast',
    note: (row) => `Episode ${row.number}, ${row.category}`,
    columns: [
      { label: 'Guest', cell: (row) => <>{row.guestName}<div className="text-secondary">{row.guestDiscipline}</div></> },
      { label: 'Length', cell: (row) => row.duration },
      { label: 'Date', cell: (row) => day(row.publishedAt) },
    ],
    empty: 'No podcasts yet. Use “Add podcast” to create the first one.',
  },
  news: {
    title: 'Art news',
    add: 'Add news',
    heading: 'News',
    note: (row) => capital(row.category),
    columns: [
      { label: 'Date', cell: (row) => day(row.publishedAt) },
      { label: 'Reading time', cell: (row) => row.readTime },
    ],
    empty: 'No news yet. Use “Add news” to create the first one.',
  },
};

export function SiteList({ sectionOverride }) {
  const { section: paramSection } = useParams();
  const section = sectionOverride || paramSection;
  if (!Object.hasOwn(SECTIONS, section)) return <Message error="This page does not exist." />;
  const { title, add, ...table } = SECTIONS[section];
  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="admin-title mb-0">{title}</h1>
        <Link className="btn btn-primary" to={`/site/${section}/edit/new`}>{add}</Link>
      </div>
      <ContentTable section={section} {...table} />
    </>
  );
}
export function SectionEditor() {
  const {
    data,
    loading,
    error
  } = useData(ADMIN_ENDPOINTS.SITE_SECTIONS);
  const [message, setMessage] = useState(''),
    [saveError, setSaveError] = useState(''),
    [busy, setBusy] = useState(false);
  async function save(event, key) {
    event.preventDefault();
    setBusy(true);
    setSaveError('');
    setMessage('');
    try {
      const content = JSON.parse(new FormData(event.currentTarget).get('content'));
      const result = await api(endpoint(ADMIN_ENDPOINTS.SITE_SECTIONS_BY_KEY, { key: key }), 'POST', {
        content
      });
      setMessage(result.message);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setBusy(false);
    }
  }
  if (!data) return <Loading loading={loading} error={error} />;
  return <><h1 className="admin-title">Website sections & navigation</h1><p>Edit text and image paths below. Keep field names and JSON structure. The public layout and CSS stay the same. Uploaded images can be reused through their /uploads/ path.</p><Message message={message} error={saveError} />
    {data.rows.map(row => <form key={row.key} className="card card-body mb-3" onSubmit={event => save(event, row.key)}><h2 className="h5">{row.label}</h2><textarea aria-label={row.label} name="content" className="form-control" rows={12} defaultValue={JSON.stringify(row.content, null, 2)} /><button disabled={busy} className="btn btn-primary align-self-start mt-3">Save section</button></form>)}
  </>;
}
