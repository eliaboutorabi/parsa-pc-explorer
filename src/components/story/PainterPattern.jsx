import React, { useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { fa } from './StoryGame';

const inks = [
  ['آبی', '#8bd5dd'], ['زرد', '#ffd469'], ['سبز', '#78a666'],
  ['صورتی', '#ed7492'], ['بنفش', '#937da8'], ['سرمه‌ای', '#39405b'], ['سفید', '#fff8e8'],
];
const colorNames = Object.fromEntries(inks.map(([name, color]) => [color, name]));
Object.assign(colorNames, {
  '#f7bc54': 'طلایی', '#b7a3d2': 'یاسی', '#719ea1': 'سبزآبی',
  '#89b878': 'سبز روشن', '#e69d82': 'هلویی', '#619961': 'سبز تیره',
});
const columns = 8;
const rows = 3;

export default function PainterPattern({ picture, landscape, onPaint, onFill }) {
  const [ink, setInk] = useState(inks[3][1]);
  const [focused, setFocused] = useState(0);
  const stroke = useRef(null);

  function paintTo(index) {
    const last = stroke.current?.last ?? index;
    const x = last % columns, y = Math.floor(last / columns);
    const dx = index % columns - x, dy = Math.floor(index / columns) - y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    const cells = [];
    for (let n = 0; n <= steps; n++) {
      cells.push(Math.round(y + dy * n / steps) * columns + Math.round(x + dx * n / steps));
    }
    onPaint(cells, ink);
    if (stroke.current) stroke.current.last = index;
  }

  function drag(event) {
    if (stroke.current?.id !== event.pointerId) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - bounds.left) / bounds.width * columns);
    const y = Math.floor((event.clientY - bounds.top) / bounds.height * rows);
    if (x < 0 || x >= columns || y < 0 || y >= rows) {
      stroke.current.last = null;
      return;
    }
    const index = y * columns + x;
    if (index !== stroke.current.last) paintTo(index);
  }

  function move(event, index) {
    let x = index % columns, y = Math.floor(index / columns);
    switch (event.key) {
      case 'ArrowLeft': x--; break;
      case 'ArrowRight': x++; break;
      case 'ArrowUp': y--; break;
      case 'ArrowDown': y++; break;
      default: return;
    }
    event.preventDefault();
    const next = Math.max(0, Math.min(rows - 1, y)) * columns + Math.max(0, Math.min(columns - 1, x));
    event.currentTarget.parentElement.children[next].focus();
  }

  return <details className="painter-editor">
    <summary><span><Palette size={16} aria-hidden="true" />نقش خودت را بکش</span></summary>
    <p>یک رنگ بردار. روی خانه‌ها بزن یا مداد را بکش. هر دو گروه همین نقش را از اول رنگ می‌کنند.</p>
    <div className="painter-tools">
      <fieldset className="painter-inks">
        <legend>رنگ مداد · {inks.find(([, color]) => color === ink)[0]}</legend>
        {inks.map(([name, color]) => <button key={color} type="button"
          style={{ backgroundColor: color }} title={name} aria-label={'مداد ' + name}
          aria-pressed={ink === color} onClick={() => setInk(color)}>
          {ink === color && <Check size={15} strokeWidth={3} aria-hidden="true" />}
        </button>)}
      </fieldset>
      <div className="painter-master" dir="ltr" role="group" aria-label="نقش مشترک، سه ردیف و هشت ستون"
        onPointerMove={drag} onPointerCancel={() => { stroke.current = null; }}
        onLostPointerCapture={() => { stroke.current = null; }}>
        {picture.map((color, index) => <button type="button" key={index} style={{ backgroundColor: color }}
          aria-label={`ردیف ${fa(Math.floor(index / columns) + 1)}، ستون ${fa(index % columns + 1)}، ${colorNames[color] ?? color}`}
          tabIndex={focused === index ? 0 : -1} onFocus={() => setFocused(index)} onKeyDown={event => move(event, index)}
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            stroke.current = { id: event.pointerId, last: index };
            paintTo(index);
          }}
          onClick={event => { if (event.detail === 0) onPaint([index], ink); }} />)}
      </div>
      <div className="painter-presets">
        <button type="button" onClick={() => onFill(Array(columns * rows).fill(inks[6][1]))}>بوم سفید</button>
        <button type="button" onClick={() => onFill(landscape)}>منظره‌ی اول</button>
      </div>
    </div>
  </details>;
}
