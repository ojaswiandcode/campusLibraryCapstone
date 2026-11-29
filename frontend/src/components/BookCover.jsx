import { useState } from 'react';

const hue = (c = '') => [...c].reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0) % 360;

// Your own cover URL wins; otherwise Open Library serves covers by ISBN (404 if it has none)
export const coverSrc = (b) =>
  b.coverUrl || (b.isbn ? `https://covers.openlibrary.org/b/isbn/${b.isbn.replace(/[^0-9X]/gi, '')}-L.jpg?default=false` : null);

// Real cover image when available, otherwise a generated cover in the category colour
export default function BookCover({ book, size = 'md' }) {
  const [failed, setFailed] = useState(false);
  const src = coverSrc(book);
  const showImg = src && !failed;
  return (
    <div className={`cover ${size}`} style={{ '--h': hue(book.category) }}>
      {showImg && (
        <img
          src={src} alt={`Cover of ${book.title}`} loading="lazy"
          onError={() => setFailed(true)}
          onLoad={(e) => e.target.naturalWidth < 10 && setFailed(true)}
        />
      )}
      {!showImg && (
        <>
          <span className="cat">{book.category}</span>
          <h4>{book.title}</h4>
          <span className="by">{book.author}</span>
        </>
      )}
    </div>
  );
}