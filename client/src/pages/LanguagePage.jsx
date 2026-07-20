import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function LanguagePage() {
  const { id } = useParams();
  const [language, setLanguage] = useState(null);
  const [entries, setEntries] = useState([]);
  const [itemsByEntry, setItemsByEntry] = useState({});

  useEffect(() => {
    api.get(`/languages/${id}`).then(setLanguage);
    api.get(`/entries?language=${id}`).then(setEntries);
  }, [id]);

  useEffect(() => {
    entries.forEach((entry) => {
      api.get(`/items?entry=${entry._id}`).then((items) => {
        setItemsByEntry((prev) => ({ ...prev, [entry._id]: items }));
      });
    });
  }, [entries]);

  if (!language) return <p>Loading...</p>;

  return (
    <div className="language-page">
      <h1>{language.name}</h1>
      <dl className="language-meta">
        {language.family && (
          <>
            <dt>Family</dt>
            <dd>{language.family}</dd>
          </>
        )}
        {language.region && (
          <>
            <dt>Region</dt>
            <dd>{language.region}</dd>
          </>
        )}
        {language.status && (
          <>
            <dt>Status</dt>
            <dd>{language.status}</dd>
          </>
        )}
        {language.l1Speakers != null && (
          <>
            <dt>L1 speakers</dt>
            <dd>{language.l1Speakers.toLocaleString()}</dd>
          </>
        )}
      </dl>

      <h2>Entries</h2>
      {entries.length === 0 && <p>No entries recorded yet for this language.</p>}
      <ul className="entry-list">
        {entries.map((entry) => (
          <li key={entry._id} className="entry-card">
            <h3>{entry.title}</h3>
            <ul className="item-list">
              {(itemsByEntry[entry._id] || []).map((item) => (
                <li key={item._id}>
                  <Link to={`/items/${item._id}`}>{item.title}</Link> <span>({item.type})</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
