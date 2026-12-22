// CMS → About page: the team strip shown below the founder's letter.
import { useState } from 'react';
import { api } from '../api.js';
import { useData, Loading, Message, ImagePreview } from '../components/Common.jsx';
import { ADMIN_ENDPOINTS, endpoint } from '../shared/apiEndpoints.js';

const MAX_MEMBERS = 24;
const POSITIONS = [['50% 0%', 'Top'], ['50% 25%', 'Upper (best for faces)'], ['50% 50%', 'Centre'], ['50% 100%', 'Bottom']];

function TeamForm({ initial }) {
  const [team, setTeam] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { members } = team;

  function change(fields) {
    setMessage('');
    setTeam((previous) => ({ ...previous, ...fields }));
  }
  // Members are matched by id, so an upload still reaches the right person after a reorder.
  function changeMember(id, fields) {
    setMessage('');
    setTeam((previous) => ({
      ...previous,
      members: previous.members.map((member) => (member.id === id ? { ...member, ...fields } : member)),
    }));
  }
  function move(index, step) {
    const next = [...members];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    change({ members: next });
  }
  function add() {
    const id = `member-${Date.now()}`;
    change({ members: [...members, { id, name: '', role: '', city: '', photo: { image: '' } }] });
  }
  function remove(member) {
    if (!window.confirm(`Remove ${member.name || 'this member'} from the team?`)) return;
    change({ members: members.filter((item) => item.id !== member.id) });
  }

  async function run(task) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      setMessage(await task());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  function upload(id, input) {
    const file = input.files?.[0];
    if (!file) return;
    run(async () => {
      const form = new FormData();
      form.set('image', file);
      try {
        const result = await api(endpoint(ADMIN_ENDPOINTS.PAGES_BY_PAGE_IMAGE, { page: 'about' }), 'POST', form);
        changeMember(id, { photo: { image: result.url, position: '50% 25%' } });
        return 'Photo uploaded. Save changes to show it on the website.';
      } finally {
        input.value = '';
      }
    });
  }
  function save(event) {
    event.preventDefault();
    run(async () => (await api(ADMIN_ENDPOINTS.ABOUT_TEAM, 'POST', team)).message);
  }

  return (
    <form onSubmit={save}>
      <fieldset disabled={busy} className="border-0 p-0 m-0">
        <div className="card mb-3">
          <div className="card-body row g-3">
            <div className="col-12">
              <label>
                <input type="checkbox" className="form-check-input me-2" checked={team.visible} onChange={(event) => change({ visible: event.target.checked })} />
                Show the team section on the About page
              </label>
            </div>
            <div className="col-md-6">
              <label htmlFor="team-heading" className="form-label">Heading</label>
              <input id="team-heading" className="form-control" value={team.heading} maxLength={80} required onChange={(event) => change({ heading: event.target.value })} />
            </div>
            <div className="col-md-6">
              <label htmlFor="team-note" className="form-label">Small text beside the heading (optional)</label>
              <input id="team-note" className="form-control" value={team.note} maxLength={120} onChange={(event) => change({ note: event.target.value })} />
            </div>
          </div>
        </div>

        {members.map((member, index) => {
          const field = (name) => `${member.id}-${name}`;
          const label = member.name || `Member ${index + 1}`;
          return (
            <div className="card mb-3" key={member.id}>
              <div className="card-header d-flex align-items-center flex-wrap gap-2">
                <strong className="me-auto">{index + 1}. {member.name || 'New member'}</strong>
                <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={`Move ${label} down`} disabled={index === members.length - 1} onClick={() => move(index, 1)}>↓</button>
                <button type="button" className="btn btn-sm btn-outline-danger" aria-label={`Remove ${label}`} disabled={members.length === 1} onClick={() => remove(member)}>Remove</button>
              </div>
              <div className="card-body row g-3">
                <div className="col-md-4">
                  <label htmlFor={field('name')} className="form-label">Name</label>
                  <input id={field('name')} className="form-control" value={member.name} maxLength={80} required onChange={(event) => changeMember(member.id, { name: event.target.value })} />
                </div>
                <div className="col-md-4">
                  <label htmlFor={field('role')} className="form-label">Role</label>
                  <input id={field('role')} className="form-control" value={member.role} maxLength={80} required onChange={(event) => changeMember(member.id, { role: event.target.value })} />
                </div>
                <div className="col-md-4">
                  <label htmlFor={field('city')} className="form-label">City (optional)</label>
                  <input id={field('city')} className="form-control" value={member.city} maxLength={80} onChange={(event) => changeMember(member.id, { city: event.target.value })} />
                </div>
                <div className="col-md-8">
                  <label htmlFor={field('photo')} className="form-label">Photo (PNG, JPEG or WebP, up to 8 MB)</label>
                  <div className="d-flex align-items-center gap-3">
                    <ImagePreview src={member.photo.image} label={label} />
                    <input id={field('photo')} type="file" className="form-control" accept="image/png,image/jpeg,image/webp" required={!member.photo.image} onChange={(event) => upload(member.id, event.target)} />
                  </div>
                  {member.photo.focus && <div className="form-text">Placeholder portrait cropped from the About banner. Upload a real photo to replace it.</div>}
                </div>
                {member.photo.image && !member.photo.focus && (
                  <div className="col-md-4">
                    <label htmlFor={field('position')} className="form-label">Part of the photo to show</label>
                    <select id={field('position')} className="form-select" value={member.photo.position || '50% 25%'} onChange={(event) => changeMember(member.id, { photo: { ...member.photo, position: event.target.value } })}>
                      {POSITIONS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <Message error={error} message={message} />
        <div className="d-flex gap-2">
          <button className="btn btn-primary">{busy ? 'Please wait...' : 'Save changes'}</button>
          <button type="button" className="btn btn-outline-primary" disabled={members.length >= MAX_MEMBERS} onClick={add}>+ Add member</button>
        </div>
      </fieldset>
    </form>
  );
}

export default function AboutTeamForm() {
  const { data, loading, error } = useData(ADMIN_ENDPOINTS.ABOUT_TEAM);
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="admin-title">About page: Team section</h1>
        <a className="btn btn-outline-secondary" href="/about#founder" target="_blank" rel="noreferrer">View page</a>
      </div>
      {data ? <TeamForm initial={data} /> : <Loading loading={loading} error={error} />}
    </>
  );
}
