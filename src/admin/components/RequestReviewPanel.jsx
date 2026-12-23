import { useEffect, useRef } from 'react';
import { ImagePreview } from './Common.jsx';
import { dateLabel, inr, statusLabel, statusTone, timeLabel } from '../utils/dashboardFormat.js';

const LABELS = {
  brandName: 'Brand / organisation', artistName: 'Selected artist', categoryName: 'Category',
  contactPhone: 'Contact number', price: 'Price / budget', quantity: 'Quantity', condition: 'Condition',
  material: 'Material / medium', size: 'Dimensions', scheduledDate: 'Event date', location: 'Location', duration: 'Duration',
};
const HIDDEN = new Set(['images', 'consent', 'publishedProductType', 'publishedProductId', 'proposal', 'ownershipNote', 'website']);
const humanLabel = key => LABELS[key] || key.replace(/([A-Z])/g, ' $1').replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
const hasValue = value => value !== undefined && value !== null && String(value).trim() !== '';
function fieldValue(key, value) {
  if (key === 'price') return inr(value);
  if (key === 'scheduledDate') return dateLabel(value + 'T12:00:00+05:30');
  if (key === 'condition') return statusLabel(value);
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export default function RequestReviewPanel({ request, note, setNote, busy, onReview, onClose }) {
  const headingRef = useRef(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [request.id]);
  const payload = request.payload || {};
  const reference = request.displayReference || `KKK-REQ-${String(request.id).padStart(4, '0')}`;
  const fields = Object.entries(payload).filter(([key, value]) => !HIDDEN.has(key) && hasValue(value));
  const message = (request.message || '').trim();
  const proposal = (payload.proposal || '').trim();
  const duplicateProposal = Boolean(proposal) && proposal.replace(/\s+/g, ' ') === message.replace(/\s+/g, ' ');
  const website = /^https?:\/\//i.test(payload.website || '') ? payload.website : '';
  const pending = request.status === 'PENDING';
  return <section className="request-inspection" aria-labelledby="request-detail-title">
    <header className="request-inspection-heading">
      <div><button type="button" className="back-link" disabled={busy} onClick={onClose}>Back to requests</button>
        <h2 id="request-detail-title" ref={headingRef} tabIndex={-1}>{request.title}</h2>
        <p className="request-inspection-meta">{request.typeSnapshot?.name || 'Customer request'}, {reference}. Sent {dateLabel(request.createdAt)} at {timeLabel(request.createdAt)}</p>
      </div>
      <span className={`admin-status-pill admin-status-pill--${statusTone(request.status)}`}>{statusLabel(request.status)}</span>
    </header>
    <div className="request-inspection-layout">
      <div className="request-inspection-main">
        <section className="card request-detail-card" aria-label="Customer information">
          <div className="request-card-heading"><h3>Customer</h3></div>
          <div className="request-customer-details">
            <div><strong>{request.user?.name || 'Customer'}</strong>{request.user?.email && <a href={`mailto:${request.user.email}`}>{request.user.email}</a>}
              {payload.contactPhone && <a href={`tel:${payload.contactPhone}`}>{payload.contactPhone}</a>}</div>
          </div>
        </section>
        <section className="card request-detail-card" aria-label="Request information">
          <div className="request-card-heading"><h3>Request</h3></div>
          {fields.length > 0 && <dl className="request-facts">{fields.map(([key, value]) => <div key={key}><dt>{humanLabel(key)}</dt><dd>{fieldValue(key, value)}</dd></div>)}</dl>}
          {message && <div className="request-prose"><h4>{duplicateProposal ? 'Collaboration proposal' : 'Customer message'}</h4><p>{message}</p></div>}
          {proposal && !duplicateProposal && <div className="request-prose"><h4>Collaboration proposal</h4><p>{proposal}</p></div>}
          {payload.ownershipNote && <div className="request-prose"><h4>Ownership details</h4><p>{payload.ownershipNote}</p></div>}
          {website && <div className="request-website"><span>Website</span><a href={website} target="_blank" rel="noreferrer">{website}</a></div>}
        </section>
        {payload.images?.length > 0 && <section className="card request-detail-card" aria-label="Submitted images">
          <div className="request-card-heading"><h3>Submitted images</h3><span>{payload.images.length}, select one to enlarge</span></div>
          <div className="request-attachments">{payload.images.map((url, index) => <a key={url} href={url} target="_blank" rel="noreferrer" aria-label={`Open submitted image ${index + 1}`}>
            <ImagePreview src={url} label={`Submitted image ${index + 1}`} />
          </a>)}</div>
        </section>}
        {request.listing && <section className="card request-detail-card request-published"><div><h3>Published in the shop</h3>
          <p>{request.listing.productType === 'painting' ? 'Painting' : 'Craft'}, {inr(request.listing.price)}, {request.listing.stock} in stock</p></div>
          <a className="btn btn-sm btn-outline-success" href={request.listing.publicPath} target="_blank" rel="noreferrer">View product</a>
        </section>}
      </div>
      <aside className="request-review-sidebar">
        <section className="card request-detail-card request-decision" aria-label="Review decision">
          <div className="request-card-heading"><h3>{pending ? 'Review this request' : 'Review completed'}</h3></div>
          {pending ? <><label htmlFor="request-review-note">Review note <span>Shown to the customer</span></label>
            <textarea id="request-review-note" className="form-control" rows={5} value={note} maxLength={2000} disabled={busy} onChange={event => setNote(event.target.value)} placeholder="Add feedback or explain your decision…" aria-describedby="request-note-help" />
            <div className="request-note-meta"><small id="request-note-help">To reject, enter a reason of at least 10 characters.</small><small>{note.length}/2000</small></div>
            <div className="request-decision-actions"><button type="button" className="btn btn-success" disabled={busy} onClick={() => onReview('APPROVED')}>{busy ? 'Saving decision…' : 'Approve this request'}</button>
              <button type="button" className="btn btn-outline-danger" disabled={busy || note.trim().length < 10} onClick={() => onReview('REJECTED')}>Reject this request</button></div>
            <p className="request-decision-hint">This covers this request only. It does not give the customer seller access.</p>
          </> : <div className="request-reviewed-summary"><span className={`admin-status-pill admin-status-pill--${statusTone(request.status)}`}>{statusLabel(request.status)}</span>
            <p>The decision and feedback are recorded below.</p></div>}
        </section>
        <section className="card request-detail-card" aria-label="Review history"><div className="request-card-heading"><h3>Review history</h3></div>
          {request.reviews?.length ? <ol className="request-review-timeline">{request.reviews.map((review, index) => <li key={index}>
            <strong>{statusLabel(review.status)}</strong><time dateTime={review.at}>{dateLabel(review.at)}, {timeLabel(review.at)}</time>
            {review.note && <p>{review.note}</p>}
          </li>)}</ol> : <div className="request-history-empty"><p>No decision yet.</p></div>}
        </section>
      </aside>
    </div>
  </section>;
}
