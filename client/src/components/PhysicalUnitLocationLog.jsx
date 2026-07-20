import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Full dated movement history for a physical unit — e.g. "present Dec 2025, absent
// Jul 2026" or "merged into Box X in March 2026" — not just a single current-location
// string, since the client already tracks this by hand across repeated archive visits.
export default function PhysicalUnitLocationLog({ physicalUnitId }) {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({ action: '', observedAt: '' });
  const [error, setError] = useState('');

  const load = () => {
    api.get(`/physical-units/${physicalUnitId}`).then((full) => setEntries(full.locationLog || []));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [physicalUnitId]);

  const addEntry = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.action.trim()) return;
    try {
      await api.post(`/physical-units/${physicalUnitId}/location-log`, {
        action: form.action,
        observedAt: form.observedAt || undefined,
      });
      setForm({ action: '', observedAt: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="location-log">
      <h4>Location / movement history</h4>
      <ul>
        {entries.length === 0 && <li>No location history logged yet.</li>}
        {entries.map((e) => (
          <li key={e._id}>
            <strong>{new Date(e.observedAt).toLocaleDateString()}</strong> — {e.action}
            {e.user?.name && <span> (logged by {e.user.name})</span>}
          </li>
        ))}
      </ul>
      <form onSubmit={addEntry} className="location-log-form">
        <input
          placeholder='Observation (e.g. "moved to shelf 12" or "stacked on Box versch.")'
          value={form.action}
          onChange={(e) => setForm((f) => ({ ...f, action: e.target.value }))}
        />
        <input
          type="date"
          value={form.observedAt}
          onChange={(e) => setForm((f) => ({ ...f, observedAt: e.target.value }))}
          title="Date observed (defaults to today if left blank)"
        />
        <button type="submit">Log entry</button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
