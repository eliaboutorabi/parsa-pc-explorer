import React, { useState } from 'react';
import BinaryPortrait from './BinaryPortrait';
import { PORTRAIT_BYTES } from './parsaPortrait';
import './binaryPortrait.css';
import {
  Binary,
  Grid3X3,
  Cpu,
  RotateCcw,
  CheckCircle2,
  Puzzle,
  Sparkles,
} from 'lucide-react';

const PIXEL_PRESETS = {
  rocket: [
    0b00011000,
    0b00111100,
    0b00100100,
    0b01111110,
    0b01111110,
    0b11011011,
    0b10011001,
    0b00100100,
  ],
  invader: [
    0b00100100,
    0b00011000,
    0b00111100,
    0b01011010,
    0b11111111,
    0b10111101,
    0b10100101,
    0b00100100,
  ],
  heart: [
    0b00000000,
    0b01100110,
    0b11111111,
    0b11111111,
    0b11111111,
    0b01111110,
    0b00111100,
    0b00011000,
  ],
  smile: [
    0b00111100,
    0b01000010,
    0b10100101,
    0b10000001,
    0b10100101,
    0b10011001,
    0b01000010,
    0b00111100,
  ],
};

// Start on the four shirt pixels whose byte also spells Parsa’s age.
const START_GROUP = Math.max(0, PORTRAIT_BYTES.indexOf(9));

function byteToBits(num) {
  return Array.from({ length: 8 }, (_, idx) => (num >> (7 - idx)) & 1);
}

function asciiPreview(val) {
  if (val >= 33 && val <= 126) return String.fromCharCode(val);
  if (val === 32) return 'فاصله (Space)';
  return '—';
}

export default function BinaryPixelStudio({
  missionSolved = false,
  onMissionComplete,
}) {
  const [tab, setTab] = useState('byte'); // 'byte' | 'pixels'
  const [bytes, setBytes] = useState(PORTRAIT_BYTES);
  const [group, setGroup] = useState(START_GROUP);
  const byteValue = bytes[group];
  const bits = byteToBits(byteValue);
  const [nameInput, setNameInput] = useState('PARSA');
  const [selectedCharIdx, setSelectedCharIdx] = useState(0);

  // 8x8 Pixel bitmap stored as 8 bytes
  const [rows, setRows] = useState(PIXEL_PRESETS.rocket);
  const [painting, setPainting] = useState(null); // 0 or 1 while pointer dragging

  const bitString = bits.join('');

  function editByte(value) {
    setBytes(prev => prev.map((byte, index) => index === group ? value : byte));
    if (!missionSolved && (value === 80 || value === 42)) {
      onMissionComplete?.('mission-binary-lock');
    }
  }

  function toggleBit(idx) {
    editByte(byteValue ^ (1 << (7 - idx)));
  }

  const loadAsciiChar = (ch, idx) => {
    const code = ch.charCodeAt(0) & 255;
    setSelectedCharIdx(idx);
    editByte(code);
  };

  const togglePixel = (rIdx, cIdx, forceVal = null) => {
    setRows((prev) =>
      prev.map((rowByte, r) => {
        if (r !== rIdx) return rowByte;
        const mask = 1 << (7 - cIdx);
        const cur = (rowByte & mask) !== 0 ? 1 : 0;
        const next = forceVal !== null ? forceVal : cur ? 0 : 1;
        return next ? rowByte | mask : rowByte & ~mask;
      })
    );
  };

  // Build SVG oscilloscope path for 8 bits
  const wavePath = (() => {
    const stepW = 54;
    const highY = 14;
    const lowY = 54;
    let d = '';
    bits.forEach((b, i) => {
      const x1 = 16 + i * stepW;
      const x2 = x1 + stepW;
      const y = b ? highY : lowY;
      if (i === 0) {
        d += `M ${x1} ${y} L ${x2} ${y}`;
      } else {
        d += ` L ${x1} ${y} L ${x2} ${y}`;
      }
    });
    return d;
  })();

  const safeChars = (nameInput || 'PARSA')
    .toUpperCase()
    .replace(/[^A-Z0-9 !?]/g, '')
    .slice(0, 8)
    .split('');

  return (
    <div
      id="binary-portrait"
      className="pw-lab"
      onPointerUp={() => setPainting(null)}
      onPointerLeave={() => setPainting(null)}
    >
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Binary size={14} aria-hidden="true" />
            آزمایشگاهِ زندهٔ صفر و یک
          </span>
          <h4 className="pw-lab-title">یکی از هشت کلید را بزن. کدام عدد عوض شد؟</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist" aria-label="حالت آزمایشگاه باینری">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'byte'}
            className={`pw-seg-tab ${tab === 'byte' ? 'is-active' : ''}`}
            onClick={() => setTab('byte')}
          >
            <Cpu size={14} aria-hidden="true" />
            <span>با کلیدها بازی کن</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'pixels'}
            className={`pw-seg-tab ${tab === 'pixels' ? 'is-active' : ''}`}
            onClick={() => setTab('pixels')}
          >
            <Grid3X3 size={14} aria-hidden="true" />
            <span>با خانه‌ها نقاشی کن</span>
          </button>
        </div>
      </div>

      {tab === 'byte' ? (
        <div className="pw-lab-body">
          <BinaryPortrait
            bytes={bytes}
            group={group}
            onSelect={setGroup}
            onReset={() => {
              setBytes(PORTRAIT_BYTES);
              setGroup(START_GROUP);
            }}
          />
          {/* 8 tactile bit switches */}
          <div className="pw-bit-grid" dir="ltr">
            {bits.map((b, idx) => {
              const weight = 1 << (7 - idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`pw-bit-switch ${b ? 'is-on' : ''}`}
                  onClick={() => toggleBit(idx)}
                  aria-pressed={Boolean(b)}
                  aria-label={`بیت با ارزش ${weight}: ${b ? 'روشن ۱' : 'خاموش ۰'}`}
                >
                  <span className="pw-bit-weight-tag">{weight}</span>
                  <span className="pw-bit-led" aria-hidden="true" />
                  <span className="pw-bit-digit">{b}</span>
                </button>
              );
            })}
          </div>

          {/* Live multi-decoder readout */}
          <div className="pw-decoder-strip">
            <div className="pw-decoder-cell">
              <span className="pw-decoder-label">هشت بیت کنار هم</span>
              <code className="pw-decoder-mono" dir="ltr">
                {bitString.slice(0, 4)} {bitString.slice(4)}
              </code>
            </div>
            <div className="pw-decoder-cell is-accent">
              <span className="pw-decoder-label">عددی که ساختی</span>
              <strong className="pw-decoder-big pw-tabular">{byteValue}</strong>
            </div>
            <div className="pw-decoder-cell">
              <span className="pw-decoder-label">معادلِ حرف در جدولِ ASCII</span>
              <strong className="pw-decoder-big" dir="ltr">
                {asciiPreview(byteValue)}
              </strong>
            </div>
          </div>

          {/* Live electrical voltage oscilloscope */}
          <details className="pw-portrait-wave">
            <summary>موج این هشت بیت را ببین</summary>
            <div className="pw-oscilloscope">
              <div className="pw-osc-meta">
                <span>موجِ ولتاژِ برق درونِ سیمِ مادربرد (اسیلوسکوپِ زنده)</span>
                <span dir="ltr" className="pw-mono-muted">
                  HIGH = 5V (1) · LOW = 0V (0)
                </span>
              </div>
              <svg
                viewBox="0 0 464 68"
                className="pw-osc-svg"
                role="img"
                aria-label={`موج الکتریکی رشته باینری ${bitString}`}
              >
                <line x1="12" y1="14" x2="452" y2="14" className="pw-osc-grid" />
                <line x1="12" y1="34" x2="452" y2="34" className="pw-osc-grid-mid" />
                <line x1="12" y1="54" x2="452" y2="54" className="pw-osc-grid" />
                <path d={wavePath} className="pw-osc-glow" />
                <path d={wavePath} className="pw-osc-line" />
                {bits.map((b, i) => (
                  <text
                    key={i}
                    x={16 + i * 54 + 27}
                    y={b ? 29 : 46}
                    textAnchor="middle"
                    className="pw-osc-bit-label"
                  >
                    {b}
                  </text>
                ))}
              </svg>
            </div>
          </details>

          {/* Name-to-Binary Encoder */}
          <div className="pw-name-encoder">
            <div className="pw-name-encoder-top">
              <label htmlFor="parsa-name-input" className="pw-inline-label">
                نامِ خودت را به انگلیسی بنویس و روی هر حرف کلیک کن تا کدِ برقش روی کلیدها بیفتد:
              </label>
              <input
                id="parsa-name-input"
                type="text"
                dir="ltr"
                maxLength={8}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="pw-text-input"
              />
            </div>
            <div className="pw-ascii-chips" dir="ltr">
              {safeChars.map((ch, idx) => {
                const code = ch.charCodeAt(0) & 255;
                const bin = code.toString(2).padStart(8, '0');
                const isSel = selectedCharIdx === idx && byteValue === code;
                return (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    className={`pw-ascii-chip ${isSel ? 'is-active' : ''}`}
                    onClick={() => loadAsciiChar(ch, idx)}
                  >
                    <span className="pw-ascii-char">{ch === ' ' ? '␣' : ch}</span>
                    <span className="pw-ascii-code">{code}</span>
                    <code className="pw-ascii-bin">{bin}</code>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hands-on Mission 1 Box */}
          <div
            className={`pw-mission-box ${missionSolved ? 'is-solved' : ''}`}
            id="mission-binary-lock"
          >
            <div className="pw-mission-head">
              {missionSolved ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <Puzzle size={18} aria-hidden="true" />
              )}
              <strong>
                {missionSolved
                  ? 'ماموریت ۱ حل شد! قفلِ باینریِ کارگاه باز شد!'
                  : 'ماموریت ۱: رمزِ قفلِ کارگاه را بساز!'}
              </strong>
            </div>
            <p>
              {missionSolved ? (
                <>
                  آفرین پارسا! دقیقاً با ترکیبِ کلیدهای برق عددِ{' '}
                  <strong className="pw-tabular">{byteValue}</strong> (
                  <code dir="ltr">{bitString}</code>) را ساختی. همین‌طوری یک بایت در کامپیوتر هم می‌تواند عدد باشد، هم حرفِ{' '}
                  <strong dir="ltr">{asciiPreview(byteValue)}</strong>!
                </>
              ) : (
                <>
                  کلیدهای بالا را طوری روشن و خاموش کن که عددِ{' '}
                  <strong>۴۲</strong> (راهنما: ۳۲ + ۸ + ۲) یا حرفِ بزرگِ{' '}
                  <strong dir="ltr">P</strong> (کدِ <strong>۸۰</strong> = ۶۴ + ۱۶) ساخته شود.
                </>
              )}
            </p>
            <div className="pw-mission-actions">
              <button
                type="button"
                className="pw-ghost-btn"
                onClick={() => editByte(0)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>خاموش کردنِ همهٔ کلیدها</span>
              </button>
              <button
                type="button"
                className="pw-ghost-btn"
                onClick={() => editByte(9)}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>سنِ پارسا (۹)</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">انگشتت را روی خانه‌ها بکش و یک شکل بساز. هر خانه‌ی روشن یک است و هر خانه‌ی خاموش صفر.</p>

          <div className="pw-pixel-toolbar">
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={() => setRows(PIXEL_PRESETS.rocket)}
            >
              سفینهٔ فضایی
            </button>
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={() => setRows(PIXEL_PRESETS.invader)}
            >
              آدمکِ فضایی
            </button>
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={() => setRows(PIXEL_PRESETS.heart)}
            >
              قلب
            </button>
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={() => setRows(PIXEL_PRESETS.smile)}
            >
              لبخند
            </button>
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={() => setRows([0, 0, 0, 0, 0, 0, 0, 0])}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>پاک کردنِ صفحه</span>
            </button>
          </div>

          <div className="pw-pixel-studio">
            <div className="pw-pixel-board" dir="ltr">
              {rows.map((rowByte, rIdx) => {
                const rowBits = byteToBits(rowByte);
                return (
                  <div key={rIdx} className="pw-pixel-row">
                    <div className="pw-pixel-cells">
                      {rowBits.map((bit, cIdx) => (
                        <button
                          key={cIdx}
                          type="button"
                          className={`pw-pixel-cell ${bit ? 'is-lit' : ''}`}
                          onPointerDown={() => {
                            const nextVal = bit ? 0 : 1;
                            setPainting(nextVal);
                            togglePixel(rIdx, cIdx, nextVal);
                          }}
                          onPointerEnter={() => {
                            if (painting !== null) {
                              togglePixel(rIdx, cIdx, painting);
                            }
                          }}
                          aria-label={`ردیف ${rIdx + 1} ستون ${cIdx + 1}: ${bit ? 'روشن' : 'خاموش'}`}
                        />
                      ))}
                    </div>
                    <code className="pw-pixel-row-bits">{rowBits.join('')}</code>
                    <span className="pw-pixel-row-dec pw-tabular">
                      = {rowByte}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="pw-pixel-note">
              <strong>چطور یک عکسِ واقعی ذخیره می‌شود؟</strong>
              <p>
                این نقاشیِ ۸×۸ فقط به <strong>۸ بایت (۶۴ بیت)</strong> حافظه نیاز دارد.
                روی مانیتورِ واقعیِ تو بیش از <strong>۲ میلیون پیکسل</strong> کنارِ هم نشسته‌اند و هر پیکسل ۲۴ بیت برای رنگِ قرمز، سبز و آبی دارد — همهٔ دنیای سه‌بعدیِ بازی‌هایت دقیقاً همین‌طور در حافظه زندگی می‌کنند!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
