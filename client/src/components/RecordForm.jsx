import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { RESOURCE_SCHEMAS, OPTION_LABEL_FIELDS } from '../adminSchemas.js';
import ItemPhysicalUnitLinks from './ItemPhysicalUnitLinks.jsx';
import PhysicalUnitLocationLog from './PhysicalUnitLocationLog.jsx';

// Flattens populated reference fields (e.g. entry.language = {_id, name, ...}) down
// to plain ids, since that's what the <select> inputs and the API expect on write.
function flatten(record) {
  const out = {};
  Object.entries(record).forEach(([key, value]) => {
    out[key] = value && typeof value === 'object' && value._id ? value._id : value;
  });
  return out;
}

function emptyValues(fields) {
  const values = {};
  fields.forEach((f) => {
    values[f.name] = f.type === 'checkbox' ? false : '';
  });
  return values;
}

// stringlist fields (e.g. Language.alternateNames) are arrays server-side but edited
// as a single comma-separated text input.
function buildInitialValues(schema, record) {
  const values = emptyValues(schema.fields);
  if (!record) return values;
  const flat = flatten(record);
  schema.fields.forEach((f) => {
    let val = flat[f.name];
    if (val === undefined) return;
    if (f.type === 'stringlist') val = Array.isArray(val) ? val.join(', ') : val || '';
    values[f.name] = val;
  });
  return values;
}

export default function RecordForm({ resourceKey, record, onSaved, onCancel }) {
  const schema = RESOURCE_SCHEMAS[resourceKey];
  const [values, setValues] = useState(() => buildInitialValues(schema, record));
  const [refOptions, setRefOptions] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    schema.fields
      .filter((f) => f.type === 'reference')
      .forEach((f) => {
        api.get(`/${f.resource}`).then((list) => {
          setRefOptions((prev) => ({ ...prev, [f.name]: list }));
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceKey]);

  const update = (field) => (e) => {
    const raw = field.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field.name]: raw }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {};
    schema.fields.forEach((f) => {
      let val = values[f.name];
      if (val === '') {
        if (f.type === 'reference') payload[f.name] = null;
        else if (f.type === 'stringlist') payload[f.name] = [];
        // otherwise: omit empty optional fields rather than writing empty strings
        return;
      }
      if (f.type === 'number') {
        val = Number(val);
      } else if (f.type === 'stringlist') {
        val = val
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      payload[f.name] = val;
    });

    try {
      if (record) {
        await api.put(`/${schema.endpoint}/${record._id}`, payload);
      } else {
        await api.post(`/${schema.endpoint}`, payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="record-form-wrap">
      <form onSubmit={submit} className="record-form">
        {schema.fields.map((f) => (
          <label key={f.name}>
            {f.label}
            {f.type === 'textarea' && <textarea value={values[f.name] || ''} onChange={update(f)} />}
            {f.type === 'select' && (
              <select value={values[f.name] || ''} onChange={update(f)} required={f.required}>
                <option value="">--</option>
                {f.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            )}
            {f.type === 'reference' && (
              <select value={values[f.name] || ''} onChange={update(f)} required={f.required}>
                <option value="">-- none --</option>
                {(refOptions[f.name] || [])
                  .filter((opt) => !record || opt._id !== record._id) // a unit can't be its own parent
                  .map((opt) => (
                    <option key={opt._id} value={opt._id}>
                      {opt[OPTION_LABEL_FIELDS[f.resource]] || opt._id}
                    </option>
                  ))}
              </select>
            )}
            {f.type === 'checkbox' && <input type="checkbox" checked={!!values[f.name]} onChange={update(f)} />}
            {(f.type === 'text' || f.type === 'number' || f.type === 'stringlist') && (
              <input
                type={f.type === 'stringlist' ? 'text' : f.type}
                value={values[f.name] ?? ''}
                onChange={update(f)}
                required={f.required}
              />
            )}
          </label>
        ))}
        {error && <p className="form-error">{error}</p>}
        <div className="record-form-actions">
          <button type="submit" disabled={saving}>
            {record ? 'Save changes' : 'Create'}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {resourceKey === 'items' && record && <ItemPhysicalUnitLinks itemId={record._id} />}
      {resourceKey === 'physical-units' && record && <PhysicalUnitLocationLog physicalUnitId={record._id} />}
    </div>
  );
}
