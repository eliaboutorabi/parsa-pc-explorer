import React, { useRef, useEffect, useId, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

// Lazy figures use their actual layout width. The fallback sizes describe each
// reading column for browsers without auto-sizes and for the eager cover.
const opening = {
  widths: [512, 864],
  sizes: 'auto, (max-width: 710px) min(430px, calc(100vw - 52px)), min(420px, 40vw)',
};
const fullPage = {
  widths: [512, 864, 1376],
  sizes: 'auto, min(1024px, calc(100vw - 52px))',
};
const illustrationPreviews = {
  'parsa-and-robot': {
    ...opening, width: 1199, height: 1312,
    sizes: '(max-width: 710px) min(250px, calc(100vw - 96px)), min(390px, 39vw)',
  },
  concept_ipmo_workshop: opening,
  concept_transistor_gates: opening,
  motherboard_city: opening,
  concept_cpu_fetch_execute: opening,
  cooling_heatpipes: opening,
  ram_workbench: opening,
  gpu_pixels: opening,
  concept_psu_powerhouse: opening,
  concept_mouse_keyboard_inside: opening,
  'parsa-detective': { ...opening, width: 1152, height: 768 },
  concept_history_timeline: fullPage,
  concept_monitor_pixels: fullPage,
  concept_peripherals_ports: fullPage,
  'parsa-sound-workshop': fullPage,
  concept_internet_journey: fullPage,
};

function illustrationSources(src) {
  const match = src.match(/^\.\/illustrations\/([\w-]+)\.(?:jpg|webp)(\?.*)?$/);
  if (!match) return;
  const [, name, version = ''] = match;
  const preview = illustrationPreviews[name];
  if (!preview) return;
  return {
    ...preview,
    srcSet: preview.widths.map(w => `./illustrations/previews/${name}-${w}.webp${version} ${w}w`).join(', '),
  };
}

/**
 * Uncropped illustration figure with a native `<dialog closedby="any">` full-screen lightbox.
 * Implements the `dialog` and `light-dismiss-a-dialog` modern web guidelines, including
 * the pointerdown/pointerup fallback when `HTMLDialogElement.prototype.closedBy` is unsupported.
 */
export default function ExpandableImage({
  src,
  alt,
  fullSrc = src,
  caption = '',
  label,
  credit,
  eager = false,
  hero = false,
  width,
  height,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const preview = illustrationSources(src);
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

  const openLightbox = (event) => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      // Safari pointer clicks can leave focus on the previous lesson control.
      // Give the native dialog its actual return target before opening it.
      event.currentTarget.focus({ preventScroll: true });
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
          srcSet={preview?.srcSet}
          sizes={preview?.sizes}
          alt={alt}
          width={width ?? preview?.width ?? 1376}
          height={height ?? preview?.height ?? 768}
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
            {opened && <img src={fullSrc} alt={alt} className="pw-lightbox-img" />}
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
