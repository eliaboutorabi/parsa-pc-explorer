import React, { useLayoutEffect, useRef, useState } from 'react';
import { ScanSearch, StepForward } from 'lucide-react';
import './pixelLens.css';

const fa = n => n.toLocaleString('fa-IR');
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function colorAt(image, frames, point) {
  const start = ((frames.top + point.y) * image.width + frames.left + point.x) * 4;
  return Array.from(image.data.subarray(start, start + 3));
}

function Crop({ frames, image, label, grid, point, color, onPick }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    canvas.current.getContext('2d')?.putImageData(image, -frames.left, -frames.top);
  }, [frames, image]);

  function pick(event) {
    if (event.detail === 0) {
      // Enter and Space advance one pixel across the image.
      const next = (point.y * frames.width + point.x + 1) % (frames.width * frames.height);
      onPick(next % frames.width, Math.floor(next / frames.width));
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    onPick(Math.floor((event.clientX - rect.left) / rect.width * frames.width),
      Math.floor((event.clientY - rect.top) / rect.height * frames.height));
  }

  function move(event) {
    const direction = directions[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    event.stopPropagation();
    onPick(point.x + direction[0], point.y + direction[1]);
  }

  return <figure>
    <figcaption>{label}</figcaption>
    <button type="button" className="bunny-pixel-map" style={{ '--cols': frames.width, '--rows': frames.height }}
      data-grid={grid} onClick={pick} onKeyDown={move}
      aria-label={`${label}، انتخاب پیکسل، ردیف ${fa(point.y + 1)}، ستون ${fa(point.x + 1)}`}
      aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown">
      <canvas ref={canvas} width={frames.width} height={frames.height} aria-hidden="true" />
      <i aria-hidden="true" style={{ '--x': point.x, '--y': point.y }} />
    </button>
    <span className="bunny-sampled-color">
      <span aria-hidden="true" style={{ backgroundColor: 'rgb(' + color.join(',') + ')' }} />
      رنگ همین خانه
    </span>
  </figure>;
}

export default function PixelLens({ frames, grid, manual, jumpLabel, onMove }) {
  const [picked, setPicked] = useState(null);
  if (!frames) return null;

  const pickedInFrame = picked && picked.x >= frames.left && picked.x < frames.left + frames.width &&
    picked.y >= frames.top && picked.y < frames.top + frames.height;
  const point = pickedInFrame ? { x: picked.x - frames.left, y: picked.y - frames.top } :
    frames.sample || { x: Math.floor(frames.width / 2), y: Math.floor(frames.height / 2) };
  const before = colorAt(frames.before, frames, point);
  const now = colorAt(frames.now, frames, point);
  const changed = before.some((value, i) => value !== now[i]);

  function pick(x, y) {
    setPicked({
      x: frames.left + Math.max(0, Math.min(frames.width - 1, x)),
      y: frames.top + Math.max(0, Math.min(frames.height - 1, y)),
    });
  }

  return <section className="bunny-pixel-lens" aria-label="ذره‌بین پیکسل‌ها">
    <div className="bunny-pixel-copy">
      <h4><ScanSearch size={18} aria-hidden="true" />ذره‌بین پیکسل‌ها</h4>
      <p>کادر سفیدِ دشت را بزرگ کرده‌ایم. روی یک خانه بزن و رنگش را زیر دو قاب ببین. با کلیدهای جهت هم می‌توانی خانه را عوض کنی.</p>
      <output aria-live={manual ? 'polite' : 'off'}>
        {frames.cameraMoved && 'دوربین با خرگوش راه رفت. '}
        {frames.changes ? `${fa(frames.changes)} پیکسل در این تکه تغییر کرد. ` : 'دو قاب مثل هم‌اند. '}
        {changed ? 'رنگ خانه‌ی نشان‌دار عوض شد.' : 'خانه‌ی نشان‌دار همان رنگ را دارد.'}
      </output>
      {manual && <button type="button" className="bunny-lens-step" onClick={onMove}>
        <StepForward size={16} aria-hidden="true" />{jumpLabel}
      </button>}
    </div>
    <div className="bunny-pixel-pair">
      <Crop frames={frames} image={frames.before} label="قاب قبلی" grid={grid} point={point} color={before} onPick={pick} />
      <Crop frames={frames} image={frames.now} label="قاب کنونی" grid={grid} point={point} color={now} onPick={pick} />
      <details className="bunny-color-values">
        <summary>سه عددِ رنگ این خانه را ببین</summary>
        <p>هر عدد می‌گوید یکی از سه نور چقدر روشن است. ۰ یعنی خاموش و ۲۵۵ یعنی تا آخر روشن.</p>
        <table>
          <thead><tr><th scope="col">قاب</th>{['قرمز', 'سبز', 'آبی'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{[before, now].map((color, i) => <tr key={i}>
            <th scope="row">{i === 0 ? 'قبلی' : 'کنونی'}</th>{color.map((value, channel) => <td key={channel}>{fa(value)}</td>)}
          </tr>)}</tbody>
        </table>
      </details>
    </div>
  </section>;
}
