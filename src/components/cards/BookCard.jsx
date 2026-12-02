import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import ComingSoon from "./ComingSoon.jsx";

// Moves the card's sheen to follow the pointer, like tilting an Apple Card in Wallet.
function handlePointerMove(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--sheen-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
  card.style.setProperty("--sheen-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
}

export default function BookCard({ book, positionClass, index }) {
  const navigate = useNavigate();
  const [showComingSoon, setShowComingSoon] = useState(false);
  const hasFiles = book.files && book.files.length > 0;

  const handleRead = () => {
    if (!hasFiles) {
      setShowComingSoon(true);
      return;
    }
    navigate(`/reader/${index}`);
  };

  return (
    <>
      <section
        className={`book-card ${positionClass}`}
        aria-label={book.title}
        onPointerMove={handlePointerMove}
      >
        {book.image ? (
          <>
            {/* The cover's colors, blurred into light behind the glass */}
            <div className="book-card__glow" aria-hidden="true">
              <img src={book.image} alt="" />
            </div>
            <img className="book-card__cover" src={book.image} alt="" />
          </>
        ) : (
          // Empty slot where a new book's cover will go
          <div className="book-card__cover book-card__cover--empty" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 6v12M6 12h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
        )}

        <svg className="book-card__mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2.42 12.713c-.136-.215-.204-.323-.242-.49a1.173 1.173 0 0 1 0-.446c.038-.167.106-.274.242-.49C3.546 9.505 6.895 5 12 5s8.455 4.505 9.58 6.287c.137.215.205.323.243.49.029.125.029.322 0 .446-.038.167-.106.274-.242.49C20.455 14.495 17.105 19 12 19c-5.106 0-8.455-4.505-9.58-6.287Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="book-card__text">
          <h4 className="book-card__title">{book.title}</h4>
          {book.subtitle && <p className="book-card__subtitle">{book.subtitle}</p>}
          {book.author && <p className="book-card__author">{book.author}</p>}
        </div>

        <button type="button" className="read-button" onClick={handleRead}>
          {hasFiles ? "Read" : "Add"}
        </button>
      </section>

      {showComingSoon &&
        createPortal(
          <ComingSoon show={showComingSoon} onClose={() => setShowComingSoon(false)} />,
          document.body
        )}
    </>
  );
}
