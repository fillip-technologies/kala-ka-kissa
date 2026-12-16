import { ADMIN_ENDPOINTS, endpoint as endpointPath } from '../shared/apiEndpoints.js';
// Exhibitions & Events: every input for this create/edit page is in this file.
// Backend validation/save: controllers/eventController.js.
import { useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData, Loading, Message } from '../components/Common.jsx';
import SellingPricePreview from '../../components/common/SellingPricePreview.jsx';

export default function EventForm() {
  // 1. Load the form's existing row, if editing.
  const { id } = useParams();
  const { account } = useOutletContext() || {};
  const isSuperadmin = account?.role === 'superadmin';
  const endpoint = endpointPath(ADMIN_ENDPOINTS.SITE_EVENTS_EDIT_BY_ID, { id: id });
  const { data, loading, error } = useData(endpoint);
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [enteredTicketPrice, setEnteredTicketPrice] = useState(null);

  // 2. Save text, checkbox state and uploaded image.
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setSaveError('');
    const form = new FormData(event.currentTarget);
    form.set('active', String(form.has('active')));
    form.set('bookingEnabled', String(form.has('bookingEnabled')));
    try {
      await api(endpoint, 'POST', form);
      navigate('/site/events');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <Loading loading={loading} error={error} />;
  const row = data.row;
  const activeType = selectedType ?? row?.type ?? 'exhibition';
  const activeTicketPrice = enteredTicketPrice ?? row?.ticketPrice ?? '0';

  // 3. Native JSX inputs for Exhibitions & Events.
  return (
    <>
      <h1 className="admin-title">{id === 'new' ? 'Add' : 'Edit'} Exhibitions & Events</h1>
      <Link to="/site/events">Back to list</Link>
      <Message error={saveError} />
      <form className="card card-body mt-3" onSubmit={submit}>
        <div className="mb-3">
          <label htmlFor="title" className="form-label">Title *</label>
          <input id="title" name="title" type="text" className="form-control" defaultValue={row?.title ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="slug" className="form-label">URL Slug *</label>
          <input id="slug" name="slug" type="text" className="form-control" defaultValue={row?.slug ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="type" className="form-label">Event Type *</label>
          <select id="type" name="type" className="form-select" defaultValue={row?.type || 'exhibition'} onChange={(e) => setSelectedType(e.target.value)}>
            <option value="exhibition">exhibition</option>
            <option value="workshop">workshop</option>
            <option value="fair">fair</option>
            <option value="competition">competition</option>
            <option value="cultural">cultural</option>
          </select>
        </div>
        
        <div className="mb-3">
          <label htmlFor="description" className="form-label">Description *</label>
          <textarea id="description" name="description" className="form-control" rows={5} defaultValue={row?.description ?? ''} required />
        </div>
        
        <div className="mb-3">
          <label htmlFor="startDate" className="form-label">Start Date *</label>
          <input id="startDate" name="startDate" type="date" className="form-control" defaultValue={row?.startDate ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="endDate" className="form-label">End Date</label>
          <input id="endDate" name="endDate" type="date" className="form-control" defaultValue={row?.endDate ?? ''} maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="time" className="form-label">Time *</label>
          <input id="time" name="time" type="text" className="form-control" defaultValue={row?.time ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="venue" className="form-label">Venue *</label>
          <input id="venue" name="venue" type="text" className="form-control" defaultValue={row?.venue ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="city" className="form-label">City *</label>
          <input id="city" name="city" type="text" className="form-control" defaultValue={row?.city ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="price" className="form-label">Display Price Label * (e.g. ₹500 or Free entry)</label>
          <input id="price" name="price" type="text" className="form-control" defaultValue={row?.price ?? ''} required maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="status" className="form-label">Status Badge</label>
          <input id="status" name="status" type="text" className="form-control" defaultValue={row?.status ?? ''} maxLength={1000} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="cover" className="form-label">Cover Image *</label>
          {row?.cover && <img src={row.cover} className="admin-form-image" alt="Current cover" />}
          <input id="cover" name="cover" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required={!row} />
        </div>
        
        <div className="mb-3">
          <label htmlFor="cta" className="form-label">Action Button</label>
          <select id="cta" name="cta" className="form-select" defaultValue={row?.cta || 'register'}>
            <option value="register">register</option>
            <option value="enquire">enquire</option>
          </select>
        </div>
        
        <div className="mb-3">
          <label htmlFor="registerUrl" className="form-label">External Registration URL (optional fallback when on-site booking is off)</label>
          <input id="registerUrl" name="registerUrl" type="url" className="form-control" defaultValue={row?.registerUrl ?? ''} maxLength={1000} />
        </div>

        <label className="mb-3">Sort order
          <input name="sortOrder" type="number" min="0" max="100000" defaultValue={row?.sortOrder ?? 0} className="form-control" />
        </label>
        <fieldset className="border rounded p-3 mb-3">
          <legend className="h5">On-site event booking</legend>
          <label className="d-block mb-3"><input type="checkbox" name="bookingEnabled" defaultChecked={row ? Boolean(row.bookingEnabled) : true} /> Allow logged-in users to book and pay on this website</label>
          <label className="d-block mb-3">Ticket price ₹ (base / organizer price; 0 = free)<input name="ticketPrice" type="number" min="0" max="999999.99" step="0.01" required defaultValue={row?.ticketPrice ?? '0'} onChange={(e) => setEnteredTicketPrice(e.target.value)} className="form-control" /></label>
          {activeType === 'workshop' && Number(activeTicketPrice) > 0 && (
            <SellingPricePreview price={activeTicketPrice} category="paidWorkshop" admin />
          )}
          <label className="d-block mb-3">Unsold seats (includes payment holds)<input name="stock" type="number" min={row?.reserved_stock || 0} max="1000000" required defaultValue={row?.stock ?? (id === 'new' ? 50 : 0)} className="form-control" /></label>
          <p className="small text-secondary">Reserved for payment: {row?.reserved_stock || 0}. Paid/free confirmed tickets reduce unsold seats automatically. Booking closes after the event end date (India time). Enabling this overrides external registration links.</p>
        </fieldset>
        {isSuperadmin ? (
          <label className="mb-3">
            <input type="checkbox" name="active" defaultChecked={row?.active ?? false} /> Published on website
          </label>
        ) : (
          <div className="alert alert-info py-2 small mb-3">
            Saved events remain Draft / Pending until approved and published by Superadmin.
          </div>
        )}
        <button className="btn btn-primary align-self-start" disabled={busy}>{busy ? 'Saving…' : 'Save content'}</button>
      </form>
    </>
  );
}
