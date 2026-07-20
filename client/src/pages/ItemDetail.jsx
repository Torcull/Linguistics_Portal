import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const IDENTITY_OPTIONS = ['native speaker', 'researcher', 'hobbyist', 'community member'];

function citationFor(item) {
  if (!item) return '';
  const year = item.dateRange || 'n.d.';
  return `${item.title} (${year}). ${item.entry?.title ? `In: ${item.entry.title}. ` : ''}Archival Linguistics Portal.`;
}

export default function ItemDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [comments, setComments] = useState([]);
  const [form, setForm] = useState({ identityTag: '', content: '' });
  const [status, setStatus] = useState('');

  const load = () => {
    api.get(`/items/${id}`).then(setItem);
    api.get(`/comments?item=${id}`).then(setComments);
  };

  useEffect(load, [id]);

  const copyCitation = async () => {
    await navigator.clipboard.writeText(citationFor(item));
    setStatus('Citation copied to clipboard.');
  };

  const submitComment = async (e) => {
    e.preventDefault();
    setStatus('');
    try {
      await api.post('/comments', { item: id, identityTag: form.identityTag || null, content: form.content });
      setForm({ identityTag: '', content: '' });
      setStatus('Thanks — your comment is awaiting moderation.');
      load();
    } catch (err) {
      setStatus(err.message);
    }
  };

  if (!item) return <p>Loading...</p>;

  const representativeScan = item.scans?.find((s) => s.isRepresentative) || item.scans?.[0];

  return (
    <div className="item-detail-page">
      <div className="item-detail-main">
        <div className="item-scan">
          {representativeScan ? (
            <img src={representativeScan.filePath} alt={`Scan of ${item.title}`} />
          ) : item.hostedHere === false && item.externalLink ? (
            <p>
              Not hosted on this portal. <a href={item.externalLink}>View at source</a>.
            </p>
          ) : (
            <p>No scan available.</p>
          )}
        </div>
        <div className="item-meta">
          <h1>{item.title}</h1>
          <dl>
            <dt>Type</dt>
            <dd>{item.type}</dd>
            <dt>Completeness</dt>
            <dd>{item.completeness}</dd>
            {item.entry?.title && (
              <>
                <dt>Entry</dt>
                <dd>{item.entry.title}</dd>
              </>
            )}
            {item.language?.name && (
              <>
                <dt>Language</dt>
                <dd>{item.language.name}</dd>
              </>
            )}
          </dl>
          <button onClick={copyCitation}>Copy citation</button>
        </div>
      </div>

      <section className="item-comments">
        <h2>Comments &amp; handwriting help</h2>
        {status && <p className="form-status">{status}</p>}
        <form onSubmit={submitComment} className="comment-form">
          <fieldset>
            <legend>{user ? 'Optionally identify yourself' : 'Identify yourself (optional, you are posting anonymously)'}</legend>
            {IDENTITY_OPTIONS.map((opt) => (
              <label key={opt}>
                <input
                  type="radio"
                  name="identityTag"
                  value={opt}
                  checked={form.identityTag === opt}
                  onChange={(e) => setForm((f) => ({ ...f, identityTag: e.target.value }))}
                />
                {opt}
              </label>
            ))}
          </fieldset>
          <textarea
            placeholder="Share a transcription, translation, or note..."
            value={form.content}
            onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            required
          />
          <button type="submit">Submit</button>
          <p className="form-hint">Comments are reviewed before appearing publicly.</p>
        </form>

        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c._id}>
              <strong>{c.user?.name || 'Anonymous'}</strong>
              {c.identityTag && <span className="identity-tag"> · {c.identityTag}</span>}
              {c.status === 'pending' && <span className="status-badge status-pending">Pending review</span>}
              <p>{c.content}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
