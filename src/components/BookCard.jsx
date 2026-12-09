import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const themeClass = book.seriesId ? `class-themed-card theme-${book.seriesId}` : '';
  return (
    <Link to={`/book/${book.id}`} className={`book-card ${themeClass}`}>
      <img src={book.coverImage} alt={book.title} />
      <div className="book-card-content">
        <span className="type">
          {book.brandName ? `${book.brandName} • ${book.type}` : book.type}
        </span>
        <h4>{book.title}</h4>
        <p>{book.shortDesc}</p>
        <span className="view-btn">View Details →</span>
      </div>
    </Link>
  );
}
