import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useToast } from '../context/Toast.jsx';
import BookCover from '../components/BookCover.jsx';

export default function Wishlist() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () => api('/wishlist').then(setItems).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false)),
    []
  );
  useEffect(() => { load(); }, [load]);

  const run = async (fn, okText) => {
    try { const r = await fn(); toast(typeof okText === 'function' ? okText(r) : okText); load(); }
    catch (ex) { toast(ex.message, 'error'); }
  };

  const ready = items.filter((b) => b.availableCopies > 0 && !b.borrowed).length;

  return (
    <section>
      <h2 className="title">My wishlist</h2>
      {!loading && items.length > 0 && (
        <p className="muted">{items.length} saved · {ready} available to borrow right now</p>
      )}

      <div className="books">
        {items.map((b) => (
          <article key={b._id} className="book">
            <BookCover book={b} />
            <div>
              <div className="t">{b.title}</div>
              <div className="a">{b.author}</div>
            </div>
            <span className={b.availableCopies ? 'pill good' : 'pill bad'}>
              {b.availableCopies ? `${b.availableCopies} of ${b.totalCopies} on shelf` : 'All copies out'}
            </span>
            <div className="row">
              {b.borrowed ? (
                <button className="ghost" disabled>You have this</button>
              ) : (
                <button disabled={!b.availableCopies}
                  onClick={() => run(() => api('/issues/borrow', { method: 'POST', body: { bookId: b._id } }),
                    (r) => `Borrowed "${b.title}". Due ${new Date(r.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`)}>
                  {b.availableCopies ? 'Borrow' : 'Not available yet'}
                </button>
              )}
              <button className="ghost" onClick={() => run(() => api(`/wishlist/${b._id}`, { method: 'DELETE' }), 'Removed from your wishlist')}>Remove</button>
            </div>
          </article>
        ))}
      </div>

      {!loading && !items.length && (
        <p className="empty">Nothing saved yet. Tap the heart on any book in <Link to="/books">Books</Link> to save it here.</p>
      )}
    </section>
  );
}