// Portfolio — up to 5 image slots. Field names match middleware/catalogUpload.js and utils/formImages.js.
import { useState } from 'react';

const SLOTS = 5;

export default function PortfolioField({ defaultValue }) {
  const initial = Array.isArray(defaultValue) ? defaultValue.map((item) => item?.src).filter(Boolean).slice(0, SLOTS) : [];
  const [slots, setSlots] = useState(() => Array.from({ length: SLOTS }, (_, i) => ({ keep: initial[i] || '', preview: '' })));

  const update = (i, patch) => setSlots((list) => list.map((slot, j) => (j === i ? { ...slot, ...patch } : slot)));

  function pick(i, event) {
    const file = event.target.files?.[0];
    if (slots[i].preview) URL.revokeObjectURL(slots[i].preview);
    update(i, { preview: file ? URL.createObjectURL(file) : '' });
  }

  function remove(i, input) {
    if (input) input.value = '';
    if (slots[i].preview) URL.revokeObjectURL(slots[i].preview);
    update(i, { keep: '', preview: '' });
  }

  return (
    <div>
      <label className="form-label">Portfolio — selected work (up to {SLOTS} images)</label>
      <div className="row g-3">
        {slots.map((slot, i) => {
          const shown = slot.preview || slot.keep;
          return (
            <div className="col-md-4" key={i}>
              <div className="border rounded p-2 h-100">
                <div className="small fw-semibold mb-1">Image {i + 1}{i === 0 ? ' (large tile)' : ''}</div>
                {shown && <img src={shown} alt={`Portfolio ${i + 1}`} className="admin-form-image" />}
                <input type="hidden" name={`portfolio_keep_${i + 1}`} value={slot.keep} />
                <input
                  id={`portfolio_${i + 1}`}
                  name={`portfolio_${i + 1}`}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="form-control"
                  onChange={(event) => pick(i, event)}
                />
                {shown && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger mt-2"
                    onClick={(event) => remove(i, event.currentTarget.parentElement.querySelector('input[type=file]'))}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <small className="text-secondary">JPG, PNG or WebP · max 5 MB each · optional. Empty portfolio falls back to the cover and portrait.</small>
    </div>
  );
}
