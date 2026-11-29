import { useEffect } from 'react';
import BookCover from './BookCover.jsx';

export default function BookModal({ book, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const pct = Math.round((book.availableCopies / book.totalCopies) * 100);
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={book.title} onClick={(e) => e.stopPropagation()}>
        <button className="x ghost" onClick={onClose} aria-label="Close">✕</button>
        <BookCover book={book} />
        <div className="detail">
          <span className="pill good">{book.category}</span>
          <h3>{book.title}</h3>
          <p className="muted">by {book.author}</p>
          {book.isbn && <p className="muted">ISBN {book.isbn}</p>}
          <div className="meter" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
          <p>{book.availableCopies} of {book.totalCopies} copies on the shelf</p>
          <div className="row">{children}</div>
        </div>
      </div>
    </div>
  );
}