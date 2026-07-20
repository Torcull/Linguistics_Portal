import { useState } from 'react';
import { api } from '../api/client.js';

export default function LanguageImport({ onImported }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    setBusy(true);
    setStatus('');
    try {
      const result = await api.post('/languages/import', { csv: text });
      const errorNote = result.errors.length ? `, ${result.errors.length} row(s) had errors` : '';
      setStatus(`Imported ${result.total} rows: ${result.created} created, ${result.updated} updated${errorNote}.`);
      onImported();
    } catch (err) {
      setStatus(`Import failed: ${err.message}`);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="language-import">
      <label>
        Import languages from CSV
        <input type="file" accept=".csv,text/csv" onChange={handleFile} disabled={busy} />
      </label>
      {status && <p className="form-status">{status}</p>}
      <p className="form-hint">
        Expected columns: Language, ISO, Family, Country, Number of L1 speakers, Status, Last native speaker,
        Revitalization efforts. Rows are matched to existing languages by name and updated in place; new names are
        created.
      </p>
    </div>
  );
}
