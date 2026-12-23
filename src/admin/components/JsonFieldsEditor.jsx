import { useMemo, useState } from 'react';

const RESERVED_KEYS = new Set([
  'sourceRequestId',
  'sourceRequestKind',
  'requestReference',
  'condition',
  'presentation',
]);

function splitObjectEntries(initial) {
  const obj = initial && typeof initial === 'object' && !Array.isArray(initial) ? initial : {};
  const preserved = {};
  const pairs = [];
  for (const [key, value] of Object.entries(obj)) {
    if (RESERVED_KEYS.has(key) || (value !== null && typeof value === 'object')) {
      preserved[key] = value;
    } else {
      pairs.push({ key, value: value == null ? '' : String(value) });
    }
  }
  return { preserved, pairs };
}

/**
 * Production key-value rows editor backed by a hidden JSON input for API compatibility.
 * Preserves internal/nested metadata keys (e.g. customer request provenance) automatically.
 */
export function KeyValueListField({ name, label, defaultValue, addLabel = '+ Add detail' }) {
  const initial = useMemo(() => splitObjectEntries(defaultValue), [defaultValue]);
  const [rows, setRows] = useState(initial.pairs);

  const jsonValue = useMemo(() => {
    const out = { ...initial.preserved };
    for (const row of rows) {
      const k = row.key.trim();
      if (k) out[k] = row.value.trim();
    }
    return JSON.stringify(out);
  }, [initial.preserved, rows]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="form-label mb-0">{label}</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => setRows((prev) => [...prev, { key: '', value: '' }])}
        >
          {addLabel}
        </button>
      </div>
      <input type="hidden" name={name} value={jsonValue} />
      {rows.length === 0 ? (
        <p className="small text-secondary mb-0">
          No extra details added yet. Click &ldquo;{addLabel}&rdquo; to add specifications such as origin, finish, or care instructions.
        </p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {rows.map((row, index) => (
            <div className="row g-2 align-items-center" key={index}>
              <div className="col-sm-5">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Label (e.g. Medium / Origin)"
                  value={row.key}
                  onChange={(e) =>
                    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, key: e.target.value } : r)))
                  }
                />
              </div>
              <div className="col-sm-5">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Value (e.g. Natural dyes on handmade paper)"
                  value={row.value}
                  onChange={(e) =>
                    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, value: e.target.value } : r)))
                  }
                />
              </div>
              <div className="col-sm-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger w-100"
                  onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Production string list editor backed by a hidden JSON array input for API compatibility.
 */
export function StringListField({ name, label, defaultValue, placeholder = 'Enter achievement', addLabel = '+ Add achievement' }) {
  const initial = Array.isArray(defaultValue) ? defaultValue.map((v) => String(v ?? '')) : [];
  const [items, setItems] = useState(initial);

  const jsonValue = useMemo(
    () => JSON.stringify(items.map((v) => v.trim()).filter(Boolean)),
    [items],
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="form-label mb-0">{label}</span>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={() => setItems((prev) => [...prev, ''])}
        >
          {addLabel}
        </button>
      </div>
      <input type="hidden" name={name} value={jsonValue} />
      {items.length === 0 ? (
        <p className="small text-secondary mb-0">No achievements added yet.</p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {items.map((item, index) => (
            <div className="input-group" key={index}>
              <input
                type="text"
                className="form-control"
                placeholder={placeholder}
                value={item}
                onChange={(e) =>
                  setItems((prev) => prev.map((v, i) => (i === index ? e.target.value : v)))
                }
              />
              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Plain-text list: one point per line. A hidden input sends the JSON array the API expects.
 */
export function LineListField({ name, label, defaultValue, placeholder, rows = 5 }) {
  const [text, setText] = useState(Array.isArray(defaultValue) ? defaultValue.join('\n') : '');
  const items = text.split('\n').map((line) => line.trim()).filter(Boolean);

  return (
    <>
      <label htmlFor={name} className="form-label">{label} *</label>
      <textarea
        id={name}
        className="form-control"
        rows={rows}
        value={text}
        placeholder={placeholder}
        aria-describedby={`${name}-help`}
        required
        onChange={(e) => {
          // "required" alone accepts blank lines, so reject whitespace-only text too.
          e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please write at least one point.');
          setText(e.target.value);
        }}
      />
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <div id={`${name}-help`} className="form-text">Write one point per line. Press Enter for the next point.</div>
    </>
  );
}

/**
 * Checkbox list (at least one required). Keeps selection order because the public
 * site treats the first value as the main one.
 */
export function CheckboxListField({ name, label, options, defaultValue }) {
  const [selected, setSelected] = useState(Array.isArray(defaultValue) ? defaultValue : []);

  return (
    <fieldset className="m-0 p-0 border-0">
      <legend className="form-label" style={{ fontSize: 'inherit' }}>{label} *</legend>
      <div className="d-flex flex-wrap gap-3">
        {options.map(([value, text], index) => (
          <div className="form-check" key={value}>
            <input
              id={`${name}-${value}`}
              type="checkbox"
              className="form-check-input"
              checked={selected.includes(value)}
              required={index === 0 && selected.length === 0}
              onChange={(e) => {
                const { checked } = e.target;
                setSelected((prev) => (checked ? [...prev, value] : prev.filter((v) => v !== value)));
              }}
            />
            <label htmlFor={`${name}-${value}`} className="form-check-label">{text}</label>
          </div>
        ))}
      </div>
      <input type="hidden" name={name} value={JSON.stringify(selected)} />
      <div className="form-text">Select at least one. The first one you select is shown as the main art form.</div>
    </fieldset>
  );
}

const KNOWN_SOCIALS = [
  ['instagram', 'Instagram URL'],
  ['youtube', 'YouTube URL'],
  ['facebook', 'Facebook URL'],
  ['website', 'Website / Portfolio URL'],
];

/**
 * Structured social URL fields backed by a hidden JSON object input for API compatibility.
 */
export function SocialLinksField({ name, label, defaultValue }) {
  const initialObj = defaultValue && typeof defaultValue === 'object' && !Array.isArray(defaultValue) ? defaultValue : {};
  const [values, setValues] = useState(() => {
    const mapped = { ...initialObj };
    for (const [k] of KNOWN_SOCIALS) {
      if (mapped[k] == null) mapped[k] = '';
    }
    return mapped;
  });

  const jsonValue = useMemo(() => {
    const out = {};
    for (const [k, v] of Object.entries(values)) {
      const trimmed = String(v ?? '').trim();
      if (trimmed) out[k] = trimmed;
    }
    return JSON.stringify(out);
  }, [values]);

  return (
    <div>
      <span className="form-label d-block mb-2">{label}</span>
      <input type="hidden" name={name} value={jsonValue} />
      <div className="row g-2">
        {KNOWN_SOCIALS.map(([key, fieldLabel]) => (
          <div className="col-md-6" key={key}>
            <label htmlFor={`${name}-${key}`} className="form-label small text-secondary mb-1">
              {fieldLabel}
            </label>
            <input
              id={`${name}-${key}`}
              type="url"
              className="form-control"
              placeholder="https://..."
              value={values[key] ?? ''}
              onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
