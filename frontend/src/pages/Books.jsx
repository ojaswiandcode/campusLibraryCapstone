import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/Toast.jsx';
import BookCover from '../components/BookCover.jsx';
import BookModal from '../components/BookModal.jsx';

const EMPTY = { title: '', author: '', category: '', isbn: '', coverUrl: '', totalCopies: 1 };

export default function Books() {
  const { user } = useAuth();
  const toast = useToast();
  const staff = user.role !== 'student';
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page, limit: 8, search: query, category });
      setData(await api(`/books?${p}`));
      setCats(await api('/books/categories'));
    } finally { setLoading(false); }
  }, [page, query, category]);

  useEffect(() => { load().catch((e) => toast(e.message, 'error')); }, [load]);

  const act = async (fn, okText) => {
    try { const r = await fn(); toast(typeof okText === 'function' ? okText(r) : okText); await load(); return true; }
    catch (ex) { toast(ex.message, 'error'); return false; }
  };

  const borrow = async (b) => {
    const ok = await act(
      () => api('/issues/borrow', { method: 'POST', body: { bookId: b._id } }),
      (r) => `Borrowed "${b.title}". Due ${new Date(r.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`
    );
    if (ok) setOpen(null);
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { ...form, totalCopies: Number(form.totalCopies) };
    const ok = await act(
      () => (form._id ? api(`/books/${form._id}`, { method: 'PUT', body }) : api('/books', { method: 'POST', body })),
      form._id ? 'Book updated' : 'Book added'
    );
    if (ok) setForm(null);
  };

  const remove = async (b) => {
    if (!confirm(`Delete "${b.title}"?`)) return;
    if (await act(() => api(`/books/${b._id}`, { method: 'DELETE' }), 'Book deleted')) setOpen(null);
  };

  const toggleWish = async (b) => {
    try {
      await api(`/wishlist/${b._id}`, { method: b.wished ? 'DELETE' : 'POST' });
      toast(b.wished ? 'Removed from your wishlist' : `Saved "${b.title}" to your wishlist`);
      await load();
    } catch (ex) { toast(ex.message, 'error'); }
  };

  const actions = (b) =>
    staff ? (
      <div className="row">
        <button className="ghost" onClick={() => { setOpen(null); setForm(b); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
        <button className="ghost danger" onClick={() => remove(b)}>Delete</button>
      </div>
    ) : b.borrowed ? (
      <button className="ghost" disabled>You have this</button>
    ) : (
      <button disabled={!b.availableCopies} onClick={() => borrow(b)}>{b.availableCopies ? 'Borrow' : 'Unavailable'}</button>
    );

  // keep the popup in sync after actions like wishlist toggles
  const current = open && (data.items.find((x) => x._id === open._id) || open);

  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section>
      <div className="hero">
        <div>
          <h2>{staff ? 'Manage the shelves' : `Hi ${user.name.split(' ')[0]}, what are you reading next?`}</h2>
          <p>{data.total} {data.total === 1 ? 'book' : 'books'} {query || category ? 'match your filters' : 'in the library'}</p>
        </div>
        <form className="searchbar" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
          <input placeholder="Search by title, author or category" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="sun">Search</button>
        </form>
      </div>

      <div className="chips">
        {['', ...cats].map((c) => (
          <button key={c || 'all'} className={`chip ${category === c ? 'on' : ''}`} onClick={() => { setCategory(c); setPage(1); }}>
            {c || 'All'}
          </button>
        ))}
        {staff && <button className="add" onClick={() => setForm({ ...EMPTY })}>Add book</button>}
      </div>

      {form && (
        <form className="panel grid" onSubmit={save}>
          <input placeholder="Title" value={form.title} onChange={f('title')} required />
          <input placeholder="Author" value={form.author} onChange={f('author')} required />
          <input placeholder="Category" value={form.category} onChange={f('category')} required />
          <input placeholder="ISBN (loads the cover)" value={form.isbn || ''} onChange={f('isbn')} />
          <input placeholder="Cover image URL (optional)" value={form.coverUrl || ''} onChange={f('coverUrl')} />
          <input type="number" min="1" placeholder="Total copies" value={form.totalCopies} onChange={f('totalCopies')} required />
          <div className="row">
            <button>{form._id ? 'Save changes' : 'Add book'}</button>
            <button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="books">
        {loading && !data.items.length
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skel" />)
          : data.items.map((b) => (
              <article key={b._id} className="book">
                <div className="cover-wrap">
                  <button className="cover-btn" onClick={() => setOpen(b)} aria-label={`View details for ${b.title}`}>
                    <BookCover book={b} />
                  </button>
                  {!staff && (
                    <button className={`heart ${b.wished ? 'on' : ''}`} onClick={() => toggleWish(b)} aria-pressed={!!b.wished}
                      aria-label={b.wished ? `Remove ${b.title} from wishlist` : `Save ${b.title} to wishlist`}>
                      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.8 4.5 6.5 4.5c2.1 0 3.6 1.1 4.5 2.6.9-1.5 2.4-2.6 4.5-2.6 3.7 0 5.6 3.9 4.1 7.3C19.5 16.4 12 21 12 21z"
                          fill={b.wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                </div>
                <div>
                  <div className="t">{b.title}</div>
                  <div className="a">{b.author}</div>
                </div>
                <span className={b.availableCopies ? 'pill good' : 'pill bad'}>
                  {b.availableCopies ? `${b.availableCopies} of ${b.totalCopies} on shelf` : 'All copies out'}
                </span>
                {actions(b)}
              </article>
            ))}
      </div>
      {!loading && !data.items.length && <p className="empty">No books match that. Try another title, author or category.</p>}

      <div className="row center">
        <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {data.page || page} of {data.pages}</span>
        <button className="ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>

      {current && (
        <BookModal book={current} onClose={() => setOpen(null)}>
          {actions(current)}
          {!staff && <button className="ghost" onClick={() => toggleWish(current)}>{current.wished ? 'Remove from wishlist' : 'Save to wishlist'}</button>}
        </BookModal>
      )}
    </section>
  );
}