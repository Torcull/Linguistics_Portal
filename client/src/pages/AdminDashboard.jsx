import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import AdminRecords from '../components/AdminRecords.jsx';

function PendingComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/comments/pending')
      .then(setComments)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const moderate = async (id, status) => {
    await api.patch(`/comments/${id}`, { status });
    load();
  };

  if (loading) return <p>Loading...</p>;
  if (comments.length === 0) return <p>No comments awaiting moderation.</p>;

  return (
    <ul className="admin-comment-list">
      {comments.map((c) => (
        <li key={c._id}>
          <p>
            <strong>{c.user?.name || 'Anonymous'}</strong>
            {c.identityTag && <span> · {c.identityTag}</span>}
          </p>
          <p>{c.content}</p>
          <div className="admin-comment-actions">
            <button onClick={() => moderate(c._id, 'approved')}>Approve</button>
            <button onClick={() => moderate(c._id, 'rejected')}>Reject</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const SECTIONS = ['moderation', 'records'];

export default function AdminDashboard() {
  const [section, setSection] = useState('moderation');

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <h2>Admin</h2>
        <nav>
          {SECTIONS.map((s) => (
            <button key={s} className={section === s ? 'active' : ''} onClick={() => setSection(s)}>
              {s === 'moderation' ? 'Moderate comments' : 'Manage records'}
            </button>
          ))}
        </nav>
      </aside>
      <section className="admin-main">
        {section === 'moderation' && (
          <>
            <h1>Pending comments</h1>
            <PendingComments />
          </>
        )}
        {section === 'records' && (
          <>
            <h1>Core records</h1>
            <AdminRecords />
          </>
        )}
      </section>
    </div>
  );
}
