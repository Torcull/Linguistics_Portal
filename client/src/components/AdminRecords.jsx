import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { RESOURCE_SCHEMAS, OPTION_LABEL_FIELDS } from '../adminSchemas.js';
import RecordForm from './RecordForm.jsx';
import LanguageImport from './LanguageImport.jsx';

const RESOURCE_KEYS = Object.keys(RESOURCE_SCHEMAS);

export default function AdminRecords() {
  const [resourceKey, setResourceKey] = useState(RESOURCE_KEYS[0]);
  const [records, setRecords] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | <record>
  const schema = RESOURCE_SCHEMAS[resourceKey];

  const load = () => {
    api.get(`/${schema.endpoint}`).then(setRecords);
  };

  useEffect(() => {
    setEditing(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceKey]);

  const remove = async (id) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    await api.del(`/${schema.endpoint}/${id}`);
    load();
  };

  const labelFor = (record) => record[OPTION_LABEL_FIELDS[resourceKey]] || record._id;

  return (
    <div className="admin-records">
      <div className="admin-records-header">
        <label>
          Record type
          <select value={resourceKey} onChange={(e) => setResourceKey(e.target.value)}>
            {RESOURCE_KEYS.map((k) => (
              <option key={k} value={k}>
                {RESOURCE_SCHEMAS[k].label}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => setEditing('new')}>+ Add {schema.label.replace(/s$/, '')}</button>
      </div>

      {schema.importable && <LanguageImport onImported={load} />}

      {editing && (
        <RecordForm
          resourceKey={resourceKey}
          record={editing === 'new' ? null : editing}
          onSaved={() => {
            setEditing(null);
            load();
          }}
          onCancel={() => setEditing(null)}
        />
      )}

      <table className="admin-records-table">
        <tbody>
          {records.map((r) => (
            <tr key={r._id}>
              <td>{labelFor(r)}</td>
              <td>
                <button onClick={() => setEditing(r)}>Edit</button>
              </td>
              <td>
                <button onClick={() => remove(r._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={3}>No {schema.label.toLowerCase()} yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
