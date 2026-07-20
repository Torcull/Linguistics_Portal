import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

// The item<->physical_unit join is the core structural fix from the brief (an item
// can span several boxes, a box can hold parts of several items) — the admin needs
// a way to create these links, not just single-parent fields.
export default function ItemPhysicalUnitLinks({ itemId }) {
  const [links, setLinks] = useState([]);
  const [units, setUnits] = useState([]);
  const [form, setForm] = useState({ physicalUnitId: '', notes: '' });
  const [error, setError] = useState('');

  const load = () => {
    api.get(`/items/${itemId}`).then((full) => setLinks(full.physicalUnits || []));
  };

  useEffect(() => {
    load();
    api.get('/physical-units').then(setUnits);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId]);

  const addLink = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.physicalUnitId) return;
    try {
      await api.post(`/items/${itemId}/physical-units`, form);
      setForm({ physicalUnitId: '', notes: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="item-unit-links">
      <h4>Physical units this item spans</h4>
      <ul>
        {links.length === 0 && <li>No physical units linked yet.</li>}
        {links.map((l) => (
          <li key={l._id}>
            {l.physicalUnit?.referenceNumber || l.physicalUnit}
            {l.notes && ` — ${l.notes}`}
          </li>
        ))}
      </ul>
      <form onSubmit={addLink} className="item-unit-link-form">
        <select
          value={form.physicalUnitId}
          onChange={(e) => setForm((f) => ({ ...f, physicalUnitId: e.target.value }))}
        >
          <option value="">-- select physical unit --</option>
          {units.map((u) => (
            <option key={u._id} value={u._id}>
              {u.referenceNumber || u._id}
            </option>
          ))}
        </select>
        <input
          placeholder="Notes (e.g. which part of the item this box holds)"
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
        />
        <button type="submit">Link</button>
      </form>
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
