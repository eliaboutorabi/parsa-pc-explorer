import React, { useRef, useState } from 'react';
import BinaryPortrait from './BinaryPortrait';
import { PORTRAIT_BYTES } from './parsaPortrait';
import './binaryPortrait.css';
import './learningLabs.css';
import {
  Binary,
  Bot,
  Heart,
  Rocket,
  Smile,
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

// Start on the four pixels whose byte also spells Parsa’s age.
const START_GROUP = Math.max(0, PORTRAIT_BYTES.indexOf(9));

function byteToBits(num) {
  return Array.from({ length: 8 }, (_, idx) => (num >> (7 - idx)) & 1);
}

function asciiPreview(val) {
  if (val >= 33 && val <= 126) return String.fromCharCode(val);
  if (val === 32) return 'فاصله';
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
  const painting = useRef(null);
  const [focusCell, setFocusCell] = useState(0);

  function moveCell(event, index) {
    const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    const row = Math.floor(index / 8), col = index % 8;
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const next = horizontal
      ? row * 8 + Math.max(0, Math.min(7, col + offsets[event.key]))
      : Math.max(0, Math.min(7, row + offsets[event.key] / 8)) * 8 + col;
    event.currentTarget.closest('.pw-pixel-board').querySelector('[data-pixel="' + next + '"]').focus();
  }

  function paintAtPointer(event) {
    if (painting.current?.pointerId !== event.pointerId) return;
    const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pixel]');
    if (!hit || !event.currentTarget.contains(hit)) return;
    const index = Number(hit.dataset.pixel);
    if (index === painting.current.last) return;
    painting.current.last = index;
    togglePixel(Math.floor(index / 8), index % 8, painting.current.value);
  }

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

  const safeChars = nameInput
    .toUpperCase()
    .replace(/[^A-Z0-9 !?]/g, '')
    .slice(0, 8)
    .split('');

  return (
    <div
      id="binary-portrait"
      className="pw-lab learning-lab"
    >
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Binary size={14} aria-hidden="true" />
            کارگاه صفر و یک
          </span>
          <h4 className="pw-lab-title">{tab === 'byte' ? 'با هشت کلید رنگ عکس پارسا را عوض کن' : 'با صفر و یک روی خانه‌ها نقاشی کن'}</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist" aria-label="حالت آزمایشگاه باینری">
          <button
            type="button"
            role="tab"
            data-reveals-mission="mission-binary-lock"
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
              <span className="pw-decoder-label">نشانه‌ی این عدد در جدول ASCII</span>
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
                <span>اگر این بیت‌ها پشت سر هم از یک سیم بگذرند، موجشان این شکلی می‌شود.</span>
                <span>خط بالا یعنی ۱، خط پایین یعنی ۰</span>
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
                نامت را با حروف انگلیسی بنویس. یک حرف را بزن تا کدش را روی کلیدها ببینی.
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
            {nameInput && !safeChars.length && <p className="pw-lab-intro" role="status">برای این بازی، صفحه‌کلید را روی انگلیسی بگذار. مثلاً PARSA را بنویس.</p>}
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
                  قفل باز شد! رمز ۴۲ از کلیدهای ۳۲، ۸ و ۲ ساخته می‌شود. رمز ۸۰ از کلیدهای ۶۴ و ۱۶. حالا یک کلید را عوض کن و ببین عدد تازه‌ات چیست.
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
          <p className="pw-lab-intro">یک شکل را انتخاب کن. با ماوس یا انگشت روی خانه‌ها بکش تا روشن یا خاموش شوند. هر خانه‌ی روشن ۱ است و هر خانه‌ی خاموش ۰.</p>

          <div className="pw-pixel-toolbar">
            {[
              ['rocket','سفینه',Rocket], ['invader','آدمک فضایی',Bot],
              ['heart','قلب',Heart], ['smile','لبخند',Smile],
            ].map(([id,label,Icon]) => (
              <button type="button" key={id} className="pw-ghost-btn"
                aria-pressed={rows.every((row,i) => row === PIXEL_PRESETS[id][i])}
                onClick={() => setRows(PIXEL_PRESETS[id])}>
                <Icon size={16} aria-hidden="true" />{label}
              </button>
            ))}
            <button type="button" className="pw-ghost-btn" onClick={() => setRows(Array(8).fill(0))}>
              <RotateCcw size={15} aria-hidden="true" />پاک کردن
            </button>
          </div>

          <div className="pw-pixel-studio">
            <div className="pw-pixel-board" dir="ltr" role="group" aria-label="بوم هشت در هشت"
              onPointerMove={paintAtPointer}
              onLostPointerCapture={() => { painting.current = null; }}
              onPointerCancel={() => { painting.current = null; }}>
              <div className="pixel-board-head pw-pixel-row" aria-hidden="true">
                <span>نقاشی</span><span>بیت‌های ردیف</span><span>عدد</span>
              </div>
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
                          data-pixel={rIdx * 8 + cIdx}
                          tabIndex={focusCell === rIdx * 8 + cIdx ? 0 : -1}
                          onFocus={() => setFocusCell(rIdx * 8 + cIdx)}
                          onKeyDown={event => moveCell(event, rIdx * 8 + cIdx)}
                          onClick={event => { if (event.detail === 0) togglePixel(rIdx, cIdx); }}
                          onPointerDown={event => {
                            if (event.button !== 0 || !event.isPrimary) return;
                            event.currentTarget.setPointerCapture(event.pointerId);
                            painting.current = { pointerId: event.pointerId, value: 1 - bit, last: rIdx * 8 + cIdx };
                            togglePixel(rIdx, cIdx, 1 - bit);
                          }}
                          aria-pressed={Boolean(bit)}
                          aria-label={`ردیف ${rIdx + 1} ستون ${cIdx + 1}: ${bit ? 'روشن' : 'خاموش'}`}
                        />
                      ))}
                    </div>
                    <code className="pw-pixel-row-bits">{rowBits.join('')}</code>
                    <span className="pw-pixel-row-dec pw-tabular">
                      {rowByte.toLocaleString('fa')}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="pw-pixel-note">
              <strong>هر ردیف یک عدد دارد</strong>
              <p>یک خانه را بزن. در همان ردیف، یکی از صفرها و یک‌ها عوض می‌شود. هشت خانه‌ی آن ردیف، کنار هم یک عدد می‌سازند.</p>
              <p>کل نقاشی هشت ردیف دارد. برای نگه داشتنش هشت بایت کافی است. یک تصویر رنگی برای هر خانه به بیت‌های بیشتری نیاز دارد.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
