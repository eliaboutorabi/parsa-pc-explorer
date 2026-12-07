import React, { useLayoutEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import ExpandableImage from '../ExpandableImage';
import { PORTRAIT_PALETTE } from './parsaPortrait';

const SIDE = 16;
const perRow = SIDE / 4;
const fa = n => n.toLocaleString('fa-IR');

export function pixelColor(byte, column) {
  return (byte >> (6 - column * 2)) & 3;
}

export default function BinaryPortrait({ bytes, group, onSelect, onToggle, onReset }) {
  const canvas = useRef(null);
  const row = Math.floor(group / perRow);
  const block = group % perRow;
  const column = block * 4;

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
    const x = Math.max(0, Math.min(perRow - 1, Math.floor((event.clientX - rect.left) / rect.width * perRow)));
    const y = Math.max(0, Math.min(SIDE - 1, Math.floor((event.clientY - rect.top) / rect.height * SIDE)));
    onSelect(y * perRow + x);
  }

  function move(event) {
    const directions = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!(event.key in directions)) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key];
    const x = Math.max(0, Math.min(perRow - 1, block + dx));
    const y = Math.max(0, Math.min(SIDE - 1, row + dy));
    onSelect(y * perRow + x);
  }

  function nextGroup() {
    onSelect((group + 1) % bytes.length);
  }

  return (
    <section className="pw-portrait-lab" aria-labelledby="pw-portrait-title">
      <header>
        <h4 id="pw-portrait-title">عکس پارسا از نزدیک</h4>
        <p>این نقاشی ۱۶ ردیف دارد و در هر ردیف ۱۶ خانه است. روی مو یا گونه‌ی پارسا بزن. چهار خانه‌ای که دورشان خط سفید می‌بینی، کلیدهایشان را اینجا دارند.</p>
      </header>
      <div className="pw-portrait-subject">
        <button type="button" className="pw-portrait-picture"
          aria-label="عکس پیکسلی پارسا. برای انتخاب چهار خانه روی عکس بزن یا از کلیدهای جهت استفاده کن."
          onKeyDown={move} onClick={event => event.detail ? pick(event) : nextGroup()}>
          <canvas ref={canvas} width={SIDE} height={SIDE} aria-hidden="true" />
          <span className="pw-pixel-selection" style={{ left: column / SIDE * 100 + '%', top: row / SIDE * 100 + '%' }} />
        </button>
        <details className="pw-portrait-reference">
          <summary>عکس اصلی پارسا</summary>
          <ExpandableImage src="./illustrations/previews/parsa-and-robot-512.webp" fullSrc="./illustrations/parsa-and-robot.jpg"
            alt="پارسا و رباتش پشت کامپیوتر" width={512} height={560} />
        </details>
      </div>
      <div className="pw-portrait-controls">
        <strong className="pw-portrait-coordinates" aria-live="polite">
          ردیف {fa(row + 1)} از بالا، خانه‌های {fa(column + 1)} تا {fa(column + 4)} از چپ
        </strong>
        <p>هر رنگ دو بیت دارد. یکی از دو کلید زیر یک رنگ را بزن و همان خانه را در عکس پیدا کن.</p>
        <div className="pw-portrait-samples" dir="ltr">
          {[0, 1, 2, 3].map(i => {
            const code = pixelColor(bytes[group], i);
            const { color, name } = PORTRAIT_PALETTE[code];
            const label = 'خانه‌ی ' + fa(column + i + 1);
            return (
              <div className="pw-portrait-pair" key={i} role="group" aria-label={label}>
                <span dir="rtl">{label}</span>
                <i className="pw-portrait-swatch" style={{ backgroundColor: color }} aria-hidden="true" />
                <strong dir="rtl">{name}</strong>
                <div className="pw-portrait-bits">
                  {[0, 1].map(j => {
                    const idx = i * 2 + j;
                    const bit = (code >> (1 - j)) & 1;
                    return (
                      <button type="button" className="pw-bit-switch" key={j} aria-pressed={Boolean(bit)}
                        aria-label={`${label}، بیت ${j === 0 ? 'چپ' : 'راست'}، ارزش ${fa(1 << (7 - idx))}`}
                        onClick={() => onToggle(idx)}>{bit}</button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="pw-portrait-navigation">
          <button type="button" className="pw-ghost-btn" onClick={() => onSelect((group + bytes.length - 1) % bytes.length)}>گروه قبلی</button>
          <button type="button" className="pw-ghost-btn" onClick={nextGroup}>گروه بعدی</button>
          <button type="button" className="pw-ghost-btn" onClick={onReset}><RotateCcw size={14} aria-hidden="true" />برگرداندن عکس</button>
        </div>
      </div>
    </section>
  );
}
