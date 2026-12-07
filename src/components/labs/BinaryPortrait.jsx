import React, { useLayoutEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { PORTRAIT_PALETTE } from './parsaPortrait';

const SIDE = 16;
const perRow = SIDE / 4;
const fa = (n) => n.toLocaleString('fa-IR');

export function pixelColor(byte, column) {
  return (byte >> (6 - column * 2)) & 3;
}

export default function BinaryPortrait({ bytes, group, onSelect, onReset }) {
  const canvas = useRef(null);
  const row = Math.floor(group / perRow);
  const column = (group % perRow) * 4;

  useLayoutEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx) return;
    bytes.forEach((byte, index) => {
      for (let x = 0; x < 4; x++) {
        ctx.fillStyle = PORTRAIT_PALETTE[pixelColor(byte, x)].color;
        ctx.fillRect((index % perRow) * 4 + x, Math.floor(index / perRow), 1, 1);
      }
    });
  }, [bytes]);

  function pick(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(perRow - 1, Math.floor(((event.clientX - rect.left) / rect.width) * perRow));
    const y = Math.min(SIDE - 1, Math.floor(((event.clientY - rect.top) / rect.height) * SIDE));
    onSelect(y * perRow + x);
  }

  function move(event) {
    const directions = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -perRow, ArrowDown: perRow };
    if (!(event.key in directions)) return;
    event.preventDefault();
    onSelect(Math.max(0, Math.min(bytes.length - 1, group + directions[event.key])));
  }

  return (
    <div className="pw-portrait-lab">
      <button
        type="button"
        className="pw-portrait-picture"
        aria-label="عکس شانزده در شانزده پارسا. برای انتخاب چهار پیکسل روی عکس بزن یا از کلیدهای جهت استفاده کن."
        onKeyDown={move}
        onClick={(event) => (event.detail ? pick(event) : onSelect((group + 1) % bytes.length))}
      >
        <canvas ref={canvas} width={SIDE} height={SIDE} aria-hidden="true" />
        <span
          className="pw-pixel-selection"
          style={{ left: (column / SIDE) * 100 + '%', top: (row / SIDE) * 100 + '%' }}
        />
      </button>
      <div className="pw-portrait-controls">
        <h4>عکس پارسا از نزدیک</h4>
        <p>
          این عکس فقط ۱۶ خانه پهنا و ۱۶ خانه بلندی دارد. روی مو یا گونه‌ی پارسا بزن. چهار خانه‌ی
          داخل کادر را اینجا بزرگ‌تر می‌بینی.
        </p>
        <div className="pw-portrait-coordinates" aria-live="polite">
          ردیف {fa(row + 1)}، خانه‌های {fa(column + 1)} تا {fa(column + 4)}
        </div>
        <div className="pw-portrait-samples" dir="ltr">
          {[0, 1, 2, 3].map((i) => {
            const code = pixelColor(bytes[group], i);
            const { color, name } = PORTRAIT_PALETTE[code];
            return (
              <div key={i} aria-label={name + ' ' + code.toString(2).padStart(2, '0')}>
                <span style={{ backgroundColor: color }} />
                <code>{code.toString(2).padStart(2, '0')}</code>
              </div>
            );
          })}
        </div>
        <p>
          چهار رنگ داریم و هر رنگ با دو بیت نوشته می‌شود. از چپ شروع کن. دو کلید اول رنگ خانه‌ی اول
          را می‌سازند. یکی را بزن و رنگش را ببین.
        </p>
        <div className="pw-portrait-navigation">
          <button
            type="button"
            className="pw-ghost-btn"
            onClick={() => onSelect((group + bytes.length - 1) % bytes.length)}
          >
            <ChevronRight size={14} />
            قبلی
          </button>
          <button
            type="button"
            className="pw-ghost-btn"
            onClick={() => onSelect((group + 1) % bytes.length)}
          >
            بعدی
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="pw-ghost-btn" onClick={onReset}>
            <RotateCcw size={13} />
            برگرداندن عکس
          </button>
        </div>
        <details className="pw-portrait-reference">
          <summary>عکس اصلی پارسا را ببین</summary>
          <img src="./illustrations/previews/parsa-and-robot-512.webp" alt="عکس پارسا که نقاشی پیکسلی از روی آن ساخته شده است" width={512} height={560} loading="lazy" />
        </details>
      </div>
    </div>
  );
}
