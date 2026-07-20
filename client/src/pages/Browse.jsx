import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Browse() {
  const [languages, setLanguages] = useState([]);
  const [entries, setEntries] = useState([]);
  const [filters, setFilters] = useState({ language: '', discipline: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/languages').then(setLanguages);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.language) params.set('language', filters.language);
    if (filters.discipline) params.set('discipline', filters.discipline);
    api
      .get(`/entries?${params.toString()}`)
      .then(setEntries)
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <div className="browse-page">
      <aside className="browse-sidebar">
        <h2>Filters</h2>
        <label>
          Language
          <select value={filters.language} onChange={(e) => setFilters((f) => ({ ...f, language: e.target.value }))}>
            <option value="">All languages</option>
            {languages.map((l) => (
              <option key={l._id} value={l._id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Discipline
          <select
            value={filters.discipline}
            onChange={(e) => setFilters((f) => ({ ...f, discipline: e.target.value }))}
          >
            <option value="">All disciplines</option>
            <option value="linguistics">Linguistics</option>
            <option value="anthropology">Anthropology</option>
            <option value="chemistry">Chemistry</option>
            <option value="other">Other</option>
          </select>
        </label>
      </aside>
      <section className="browse-results">
        <h1>Browse</h1>
        {loading && <p>Loading...</p>}
        {!loading && entries.length === 0 && <p>No entries match these filters.</p>}
        <ul className="entry-list">
          {entries.map((entry) => (
            <li key={entry._id} className="entry-card">
              <h3>{entry.title}</h3>
              <p>
                {entry.language?.name && (
                  <Link to={`/languages/${entry.language._id}`}>{entry.language.name}</Link>
                )}
                {entry.discipline && <span> · {entry.discipline}</span>}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
