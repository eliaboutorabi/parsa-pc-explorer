import React, { useState } from 'react';
import { pixelColor, PORTRAIT_PALETTE } from './parsaPortrait';
import './nameByteEncoder.css';

const encoder = new TextEncoder();
const fa = n => n.toLocaleString('fa');
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('fa', { granularity: 'grapheme' }) : null;
const lettersOf = text => segmenter
  ? Array.from(segmenter.segment(text), part => part.segment)
  : Array.from(text);
const byteButtonId = (letter, byte) => `name-letter-${letter}-byte-${byte}`;

export default function NameByteEncoder({ byteValue, group, onLoad }) {
  const [text, setText] = useState('پارسا');
  const [chosen, setChosen] = useState(null);
  const letters = lettersOf(text);
  const active = chosen && chosen.group === group && chosen.value === byteValue ? chosen : null;

  function typeName(event) {
    setText(lettersOf(event.target.value).slice(0, 8).join(''));
    setChosen(null);
  }

  function rememberByte(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const bookReturnTo = byteButtonId(active.index, active.offset);
    window.history.replaceState({ ...window.history.state, bookReturnTo }, '');
  }

  return (
    <section className="byte-name" aria-labelledby="byte-name-title">
      <h4 id="byte-name-title">نامت چند بایت دارد؟</h4>
      <p>کامپیوتر نوشته را هم با عدد نگه می‌دارد. در روش <bdi>UTF-8</bdi>، حرف <bdi>P</bdi> یک بایت می‌گیرد و حرف «پ» دو بایت. هر بایت هشت بیت دارد.</p>
      <div className="byte-name-input">
        <label htmlFor="parsa-name-input">نامت را فارسی یا انگلیسی بنویس (تا هشت حرف)</label>
        <input id="parsa-name-input" className="pw-text-input" dir="auto" type="text" autoComplete="off"
          placeholder="پارسا" value={text} onChange={typeName} maxLength={48} />
        <span>{text ? `روی هم ${fa(encoder.encode(text).length)} بایت` : ''}</span>
      </div>
      {text && <>
        <p>یک کد را بزن. هر دو رقمِ آن، رنگ یکی از چهار خانه‌ی عکس پارسا را می‌سازد.</p>
        <div className="byte-name-letters" dir="auto">
          {letters.map((letter, index) => {
            const label = letter.trim() || 'فاصله';
            const bytes = Array.from(encoder.encode(letter));
            return (
              <div key={index} className="byte-name-letter" role="group" aria-label={label}>
                <strong>{label}</strong>
                {bytes.map((value, offset) => {
                  const bits = value.toString(2).padStart(8, '0');
                  const selected = active?.index === index && active?.offset === offset;
                  return (
                    <button key={offset} type="button" id={byteButtonId(index, offset)}
                      className="pw-ascii-chip" aria-pressed={selected} dir="ltr"
                      aria-label={`${label}، بایت ${fa(offset + 1)}، عدد ${fa(value)}، کد ${bits}`}
                      onClick={() => { setChosen({ index, offset, group, value }); onLoad(value); }}>
                      <code>{bits}</code>
                      <span dir="rtl">عدد {fa(value)}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </>}
      <div className="byte-name-result" role="status">
        {active && <>
          <span>بایت {fa(active.offset + 1)} از «<bdi>{letters[active.index].trim() || 'فاصله'}</bdi>» این چهار رنگ را در عکس پارسا گذاشت.</span>
          <span className="byte-name-colors" dir="ltr" role="img"
            aria-label={[0, 1, 2, 3].map(i => PORTRAIT_PALETTE[pixelColor(active.value, i)].name).join('، ')}>
            {[0, 1, 2, 3].map(i => <i key={i} style={{ backgroundColor: PORTRAIT_PALETTE[pixelColor(active.value, i)].color }} />)}
          </span>
          <a href="#binary-portrait-pixels" onClick={rememberByte}>روی عکس ببین</a>
        </>}
      </div>
    </section>
  );
}
