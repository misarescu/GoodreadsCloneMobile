import { useEffect, useState } from "react";
import NewBadge from "./NewBadge";
import { fetchBooks, reviewCountLabel, type Book } from "./books";

export default function BookList() {
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchBooks()
      .then((b) => {
        if (!cancelled) setBooks(b);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ul className="book-list">
      {books.map((book) => (
        <li key={book.id} data-testid="book-item">
          <span className="book-title">{book.title}</span>{" "}
          {book.is_new === true && (
            <>
              <NewBadge />{" "}
            </>
          )}
          <span className="review-count">{reviewCountLabel(book.review_count)}</span>
        </li>
      ))}
    </ul>
  );
}
