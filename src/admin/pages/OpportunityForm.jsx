import { ADMIN_ENDPOINTS, endpoint as endpointPath } from '../shared/apiEndpoints.js';
// Artist Opportunities: every input for this create/edit page is in this file.
// Backend validation/save: controllers/opportunityController.js.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useData, Loading, Message } from '../components/Common.jsx';
import { CheckboxListField, LineListField } from '../components/JsonFieldsEditor.jsx';
import { ART_FORMS, OPPORTUNITY_TYPES } from '../config/opportunityLabels.js';

export default function OpportunityForm() {
  // 1. Load the form's existing row, if editing.
  const { id } = useParams();
  const endpoint = endpointPath(ADMIN_ENDPOINTS.SITE_OPPORTUNITIES_EDIT_BY_ID, { id: id });
  const { data, loading, error } = useData(endpoint);
  const navigate = useNavigate();
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  // 2. Save text, checkbox state and uploaded image.
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setSaveError('');
    const form = new FormData(event.currentTarget);
    form.set('active', String(form.has('active')));
    try {
      await api(endpoint, 'POST', form);
      navigate('/site/opportunities');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <Loading loading={loading} error={error} />;
  const row = data.row;

  // 3. Native JSX inputs for Artist Opportunities.
  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h1 className="admin-title mb-0">{id === 'new' ? 'Add' : 'Edit'} Artist Opportunity</h1>
        <Link className="btn btn-outline-secondary" to="/site/opportunities">
          Back to list
        </Link>
      </div>
      <Message error={saveError} />
      <div className="card">
        <div className="card-body">
          <form onSubmit={submit}>
            <div className="row g-3">
              <div className="col-12">
                <div className="admin-form-section">Basic details</div>
              </div>

              <div className="col-md-6">
                <label htmlFor="title" className="form-label">Title *</label>
                <input id="title" name="title" type="text" className="form-control" defaultValue={row?.title ?? ''} required maxLength={1000} />
              </div>

              <div className="col-md-6">
                <label htmlFor="slug" className="form-label">URL Slug *</label>
                <input id="slug" name="slug" type="text" className="form-control" defaultValue={row?.slug ?? ''} required maxLength={1000} />
              </div>

              <div className="col-md-4">
                <label htmlFor="type" className="form-label">Opportunity Type</label>
                <select id="type" name="type" className="form-select" defaultValue={row?.type || 'open-call'}>
                  {Object.entries(OPPORTUNITY_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>

              <div className="col-md-4">
                <label htmlFor="organiser" className="form-label">Organiser *</label>
                <input id="organiser" name="organiser" type="text" className="form-control" defaultValue={row?.organiser ?? ''} required maxLength={1000} />
              </div>

              <div className="col-md-4">
                <label htmlFor="mode" className="form-label">Mode</label>
                <select id="mode" name="mode" className="form-select" defaultValue={row?.mode || 'On-site'}>
                  <option value="On-site">On-site</option>
                  <option value="Online">Online</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="col-12">
                <label htmlFor="description" className="form-label">Short Description *</label>
                <textarea id="description" name="description" className="form-control" rows={3} defaultValue={row?.description ?? ''} required />
              </div>

              <div className="col-12">
                <div className="admin-form-section">Schedule, location &amp; disciplines</div>
              </div>

              <div className="col-md-4">
                <label htmlFor="deadline" className="form-label">Application Deadline *</label>
                <input id="deadline" name="deadline" type="date" className="form-control" defaultValue={row?.deadline ?? ''} required maxLength={1000} />
              </div>

              <div className="col-md-4">
                <label htmlFor="location" className="form-label">Location *</label>
                <input id="location" name="location" type="text" className="form-control" defaultValue={row?.location ?? ''} required maxLength={1000} />
              </div>

              <div className="col-md-4">
                <label htmlFor="dates" className="form-label">Program Dates</label>
                <input id="dates" name="dates" type="text" className="form-control" defaultValue={row?.dates ?? ''} maxLength={1000} />
              </div>

              <div className="col-md-6">
                <label htmlFor="reward" className="form-label">Reward / Grant</label>
                <input id="reward" name="reward" type="text" className="form-control" defaultValue={row?.reward ?? ''} maxLength={1000} />
              </div>

              <div className="col-md-6">
                <CheckboxListField name="disciplines" label="Disciplines" options={Object.entries(ART_FORMS)} defaultValue={row?.disciplines} />
              </div>

              <div className="col-12">
                <div className="admin-form-section">Opportunity details</div>
              </div>

              <div className="col-md-6">
                <label htmlFor="about" className="form-label">About Opportunity *</label>
                <textarea id="about" name="about" className="form-control" rows={5} defaultValue={row?.about ?? ''} required />
              </div>

              <div className="col-md-6">
                <label htmlFor="eligibility" className="form-label">Eligibility Criteria *</label>
                <textarea id="eligibility" name="eligibility" className="form-control" rows={5} defaultValue={row?.eligibility ?? ''} required />
              </div>

              <div className="col-md-6">
                <LineListField name="whatYouGet" label="What You Get" defaultValue={row?.whatYouGet} placeholder={'Exhibition space\nMentorship'} />
              </div>

              <div className="col-md-6">
                <LineListField name="whoCanApply" label="Who Can Apply" defaultValue={row?.whoCanApply} placeholder={'Emerging artists\nStudents'} />
              </div>

              <div className="col-md-6">
                <LineListField name="steps" label="Application Steps" defaultValue={row?.steps} placeholder={'Submit portfolio\nShortlist review'} />
              </div>

              <div className="col-md-6">
                <LineListField name="keepReady" label="Keep Ready" defaultValue={row?.keepReady} placeholder={'CV / Bio\n3–5 artwork samples'} />
              </div>

              <div className="col-12">
                <div className="admin-form-section">Cover &amp; application settings</div>
              </div>

              <div className="col-md-6">
                <label htmlFor="cover" className="form-label">Cover Image {!row && '*'}</label>
                {row?.cover && <img src={row.cover} className="admin-form-image" alt="Current cover" />}
                <input id="cover" name="cover" type="file" accept="image/png,image/jpeg,image/webp" className="form-control" required={!row} />
              </div>

              <div className="col-md-3">
                <label htmlFor="applyVia" className="form-label">How artists apply</label>
                <select id="applyVia" name="applyVia" className="form-select" defaultValue={row?.applyVia || 'kkk'}>
                  <option value="kkk">Form on Kala Ka Kissa</option>
                  <option value="external">Organiser&rsquo;s website</option>
                </select>
              </div>

              <div className="col-md-3">
                <label htmlFor="applyLink" className="form-label">Organiser&rsquo;s application link</label>
                <input id="applyLink" name="applyLink" type="url" className="form-control" defaultValue={row?.applyLink ?? ''} maxLength={1000} />
                <div className="form-text">Needed only for the organiser&rsquo;s website.</div>
              </div>

              <div className="col-md-4">
                <label htmlFor="sortOrder" className="form-label">Sort Order</label>
                <input id="sortOrder" name="sortOrder" type="number" min="0" max="100000" defaultValue={row?.sortOrder ?? 0} className="form-control" />
              </div>

              <div className="col-md-8 d-flex align-items-end">
                <div className="form-check form-switch mb-2">
                  <input id="active" type="checkbox" name="active" className="form-check-input" defaultChecked={row?.active ?? false} />
                  <label htmlFor="active" className="form-check-label">Published on website</label>
                </div>
              </div>

              <div className="col-12 d-flex align-items-center gap-2 pt-2 border-top">
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? 'Saving…' : 'Save opportunity'}
                </button>
                <Link className="btn btn-outline-secondary" to="/site/opportunities">
                  Cancel
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
