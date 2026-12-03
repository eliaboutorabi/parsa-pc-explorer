import React, { useState, useRef, useEffect, useId } from 'react';
import { Search, X, ArrowLeft, BookOpen } from 'lucide-react';
import { GLOSSARY_SEARCH_ITEMS, CHAPTERS } from '../data/courseMeta';

/**
 * Native `<dialog closedby="any">` quick search & Persian concept glossary (Cmd/Ctrl+K).
 */
export default function SearchModal({ open, onClose, onNavigate }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const titleId = useId();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const results = q
    ? GLOSSARY_SEARCH_ITEMS.filter(
        (item) =>
          item.term.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
      )
    : GLOSSARY_SEARCH_ITEMS;

  const chapterById = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));

  const jumpTo = (chapterId) => {
    dialogRef.current?.close();
    onNavigate(chapterId);
  };

  return (
    <dialog
      ref={dialogRef}
      className="pw-search-dialog"
      closedby="any"
      aria-labelledby={titleId}
    >
      <div className="pw-search-shell">
        <div className="pw-search-top">
          <h2 id={titleId} className="sr-only">
            جستجو در فرهنگِ واژگان و فصل‌های کتابِ کامپیوترِ پارسا
          </h2>
          <Search size={18} className="pw-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در مفاهیم و قطعات... (مثلاً: ترانزیستور، پینگ، پیکسل، رم، صدا، پاور)"
            className="pw-search-input"
            aria-label="عبارت جستجو"
          />
          <form method="dialog">
            <button
              type="submit"
              className="pw-icon-btn"
              aria-label="بستنِ پنجرهٔ جستجو"
            >
              <X size={17} />
            </button>
          </form>
        </div>

        <div className="pw-search-results">
          {results.length === 0 ? (
            <div className="pw-search-empty">
              موردی برای «{query}» پیدا نشد. کلماتی مثل «پیکسل»، «رم»، «صدا»، «اینترنت» یا «پردازنده» را امتحان کن!
            </div>
          ) : (
            results.map((item) => {
              const ch = chapterById[item.chapterId];
              return (
                <button
                  key={item.id}
                  type="button"
                  className="pw-search-item"
                  onClick={() => jumpTo(item.chapterId)}
                >
                  <div className="pw-search-item-head">
                    <span className="pw-search-term">
                      <BookOpen size={14} aria-hidden="true" />
                      {item.term}
                    </span>
                    {ch && (
                      <span className="pw-search-chapter-badge">
                        {ch.partLabel}
                      </span>
                    )}
                  </div>
                  <p className="pw-search-summary">{item.summary}</p>
                  <span className="pw-search-go">
                    <span>رفتن به فصل</span>
                    <ArrowLeft size={13} aria-hidden="true" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="pw-search-foot">
          <span>کلید Esc یا کلیک بیرون برای بستن</span>
          <span className="pw-kbd-hint" dir="ltr">
            <kbd>⌘</kbd> + <kbd>K</kbd>
          </span>
        </div>
      </div>
    </dialog>
  );
}
