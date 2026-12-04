import React, { useRef, useEffect, useId, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

/**
 * Uncropped illustration figure with a native `<dialog closedby="any">` full-screen lightbox.
 * Implements the `dialog` and `light-dismiss-a-dialog` modern web guidelines, including
 * the pointerdown/pointerup fallback when `HTMLDialogElement.prototype.closedBy` is unsupported.
 */
export default function ExpandableImage({
  src,
  alt,
  caption = '',
  label,
  credit,
  eager = false,
  hero = false,
  width = 1376,
  height = 768,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Fallback light-dismiss only when native `closedby` is unsupported (e.g. older Safari)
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
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }
  }, []);

  const openLightbox = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      setOpened(true);
      dialog.showModal();
    }
  };

  return (
    <figure className={`pw-figure ${hero ? 'is-hero' : ''}`}>
      <button
        type="button"
        className="pw-figure-trigger"
        onClick={openLightbox}
        aria-label={`بزرگ‌نماییِ تصویر: ${alt}`}
      >
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className="pw-figure-img"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        <span className="pw-figure-zoom-hint" aria-hidden="true">
          <Maximize2 size={14} />
          <span>بزرگ‌نمایی</span>
        </span>
      </button>

      {caption && (
        <figcaption className="pw-figure-caption">
          {label && <strong>{label}</strong>}
          {caption}
        </figcaption>
      )}

      <dialog
        ref={dialogRef}
        className="pw-lightbox-dialog"
        closedby="any"
        aria-labelledby={titleId}
      >
        <div className="pw-lightbox-frame">
          <div className="pw-lightbox-bar">
            <h2 id={titleId} className="pw-lightbox-title">
              {alt}
            </h2>
            <form method="dialog">
              <button
                type="submit"
                className="pw-icon-btn"
                aria-label="بستنِ بزرگ‌نمایی"
                autoFocus
              >
                <X size={18} />
              </button>
            </form>
          </div>
          <div className="pw-lightbox-body">
            {opened && <img src={src} alt={alt} className="pw-lightbox-img" />}
            {caption && <p className="pw-lightbox-caption">{caption}</p>}
            {credit && (
              <details className="pw-photo-credit">
                <summary>درباره‌ی این عکس</summary>
                <div dir="auto"><a href={credit.url}>{credit.title}</a> · <bdi>{credit.author}</bdi></div>
                <div>نسخه‌ی کوچک‌شده برای کتاب · <a href={credit.licenseUrl || credit.url}><bdi>{credit.license}</bdi></a></div>
              </details>
            )}
          </div>
        </div>
      </dialog>
    </figure>
  );
}
