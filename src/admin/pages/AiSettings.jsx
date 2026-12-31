import { useEffect, useState } from 'react';
import { api } from '../api.js';

const MODELS = [
  { value: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite (Recommended — fast & live)' },
  { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
  { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
];

export default function AiSettings() {
  const [form, setForm] = useState({
    enabled: false,
    apiKey: '',
    hasApiKey: false,
    maskedApiKey: '',
    keyName: 'Gemini API Key',
    projectName: '',
    projectNumber: '',
    model: 'gemini-3.5-flash-lite',
    systemPrompt: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    let alive = true;
    api('/ai-settings')
      .then((data) => {
        if (!alive || !data?.settings) return;
        setForm((prev) => ({
          ...prev,
          ...data.settings,
          apiKey: '',
        }));
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const payload = {
        enabled: form.enabled,
        keyName: form.keyName,
        projectName: form.projectName,
        projectNumber: form.projectNumber,
        model: form.model,
        systemPrompt: form.systemPrompt,
      };
      if (form.apiKey.trim()) payload.apiKey = form.apiKey.trim();
      const data = await api('/ai-settings', 'POST', payload);
      setForm((prev) => ({
        ...prev,
        ...data.settings,
        apiKey: '',
      }));
      setMessage(data.message || 'AI Auto-Reply settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setError('');
    setMessage('');
    setTestResult(null);
    try {
      const payload = { model: form.model };
      if (form.apiKey.trim()) payload.apiKey = form.apiKey.trim();
      const data = await api('/ai-settings/test', 'POST', payload);
      setTestResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setTesting(false);
    }
  }

  if (loading) return <div className="p-4 text-secondary">Loading AI Auto-Reply settings…</div>;

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 className="admin-title mb-0">AI Auto-Reply (Gemini)</h1>
          <p className="text-secondary small mb-0">
            Configure dynamic Gemini API credentials stored securely (encrypted) in the database. Replies automatically to customer product chats.
          </p>
        </div>
        <span
          className={`badge rounded-pill px-3 py-2 ${form.enabled ? 'text-bg-success' : 'text-bg-secondary'}`}
          style={{ fontSize: 12 }}
        >
          {form.enabled ? '● Enabled' : '○ Disabled'}
        </span>
      </div>

      {message && <div className="alert alert-success py-2">{message}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {testResult?.ok && (
        <div className="alert alert-info py-2">
          <strong>Gemini Connected ({testResult.model})!</strong>
          <div className="small mt-1">{testResult.sampleReply}</div>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSave} className="row g-3">
            <div className="col-12">
              <div className="form-check form-switch p-3 rounded bg-light border d-flex align-items-center justify-content-between">
                <div>
                  <label className="form-check-label fw-semibold" htmlFor="ai-enabled">
                    Enable AI Auto-Reply for Product Chats
                  </label>
                  <div className="small text-secondary">
                    When enabled, Gemini automatically answers buyer questions using the exact painting/craft details from the chat.
                  </div>
                </div>
                <input
                  id="ai-enabled"
                  type="checkbox"
                  className="form-check-input m-0"
                  style={{ width: 46, height: 24, cursor: 'pointer' }}
                  checked={form.enabled}
                  onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
                />
              </div>
            </div>

            <div className="col-md-6">
              <label htmlFor="ai-key" className="form-label fw-semibold">
                Gemini API Key {form.hasApiKey && <span className="text-success small">(Saved)</span>}
              </label>
              <input
                id="ai-key"
                type="password"
                className="form-control"
                value={form.apiKey}
                onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
                placeholder={form.hasApiKey ? `Saved: ${form.maskedApiKey} (leave blank to keep)` : 'Paste Gemini API key'}
                autoComplete="off"
              />
              {form.hasApiKey && (
                <div className="form-text">Stored encrypted in database. Enter a new key only when you want to replace it.</div>
              )}
            </div>

            <div className="col-md-6">
              <label htmlFor="ai-model" className="form-label fw-semibold">Gemini Model</label>
              <select
                id="ai-model"
                className="form-select"
                value={MODELS.some((m) => m.value === form.model) ? form.model : 'gemini-3.5-flash-lite'}
                onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              >
                {MODELS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <label htmlFor="ai-key-name" className="form-label">Key Name</label>
              <input
                id="ai-key-name"
                type="text"
                className="form-control"
                value={form.keyName}
                onChange={(e) => setForm((f) => ({ ...f, keyName: e.target.value }))}
                placeholder="Gemini API Key"
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="ai-project-name" className="form-label">Project Name</label>
              <input
                id="ai-project-name"
                type="text"
                className="form-control"
                value={form.projectName}
                onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))}
                placeholder="projects/375260998963"
              />
            </div>

            <div className="col-md-4">
              <label htmlFor="ai-project-number" className="form-label">Project Number</label>
              <input
                id="ai-project-number"
                type="text"
                className="form-control"
                value={form.projectNumber}
                onChange={(e) => setForm((f) => ({ ...f, projectNumber: e.target.value }))}
                placeholder="375260998963"
              />
            </div>

            <div className="col-12">
              <label htmlFor="ai-prompt" className="form-label fw-semibold">AI Instructions (System Prompt)</label>
              <textarea
                id="ai-prompt"
                rows={4}
                className="form-control"
                value={form.systemPrompt}
                onChange={(e) => setForm((f) => ({ ...f, systemPrompt: e.target.value }))}
                placeholder="Instructions for how Gemini should reply about products..."
              />
              <div className="form-text">
                Product title, artist, price, size, medium/material, category, stock, and shipping info are automatically appended for each chat.
              </div>
            </div>

            <div className="col-12 d-flex flex-wrap gap-2 pt-2">
              <button type="submit" className="btn btn-primary px-4" disabled={saving}>
                {saving ? 'Saving…' : 'Save Settings'}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={testing || (!form.hasApiKey && !form.apiKey.trim())}
                onClick={handleTest}
              >
                {testing ? 'Testing…' : 'Test Gemini Connection'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
