import React, { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Monitor, Mouse, MousePointer2, RotateCcw } from 'lucide-react';
import { StoryGame } from './StoryGame';
import './mouseGame.css';

const middle = { x: 0, y: 0 };
const start = { previous: middle, current: middle, atEdge: false };
const steps = {
  ArrowLeft: { x: -1, y: 0, label: 'چپ', Icon: ArrowLeft },
  ArrowUp: { x: 0, y: -1, label: 'بالا', Icon: ArrowUp },
  ArrowDown: { x: 0, y: 1, label: 'پایین', Icon: ArrowDown },
  ArrowRight: { x: 1, y: 0, label: 'راست', Icon: ArrowRight },
};

function direction(x, y) {
  return [y < 0 ? 'بالا' : y > 0 ? 'پایین' : '', x < 0 ? 'چپ' : x > 0 ? 'راست' : ''].filter(Boolean).join(' و ');
}

function crosshair(position) {
  return { left: (50 + position.x * 11) + '%', top: (50 + position.y * 15) + '%' };
}

// The same marks stay fixed on the pad. Each sensor frame looks at them from a new position.
function PadSurface({ position = middle, sensor = false }) {
  const size = sensor ? 78 : 100;
  const left = position.x * 11 - size / 2;
  const top = position.y * 15 - size / 2;
  return (
    <svg className="optical-texture" viewBox={`${left} ${top} ${size} ${size}`} preserveAspectRatio="none" aria-hidden="true">
      <path d="M-140 -30 Q-55 -43 15 -30 T150 -28 M-140 8 Q-95 0 -52 8 T94 12 T160 15 M-150 35 Q-80 27 -28 35 T95 42"
        fill="none" stroke="#b98c59" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <g stroke="#8b603f" strokeLinecap="round" strokeWidth={sensor ? 4 : 3}>
        <path d="M-27 -17 h.3 M23 -23 h.3 M18 14 h.5" vectorEffect="non-scaling-stroke" />
      </g>
      <path d="M0 0 h.05" stroke="#372d30" strokeWidth={sensor ? 11 : 8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function SensorFrame({ title, position, glass }) {
  return (
    <figure className="optical-frame">
      <figcaption>{title}</figcaption>
      {glass ? <div className="optical-glass-frame" aria-hidden="true" /> : <PadSurface position={position} sensor />}
    </figure>
  );
}

export default function MouseGame() {
  const [frames, setFrames] = useState(start);
  const [glass, setGlass] = useState(false);
  const drag = useRef(null);
  const padLabel = useId();
  const { previous, current } = frames;
  const dx = current.x - previous.x;
  const dy = current.y - previous.y;

  function move(x, y, relative = false) {
    setFrames(old => {
      const wantedX = relative ? old.current.x + x : x;
      const wantedY = relative ? old.current.y + y : y;
      const next = { x: Math.max(-3, Math.min(3, wantedX)), y: Math.max(-2, Math.min(2, wantedY)) };
      if (next.x !== old.current.x || next.y !== old.current.y) {
        return { previous: old.current, current: next, atEdge: false };
      }
      if (!old.atEdge && (wantedX !== next.x || wantedY !== next.y)) {
        return { previous: old.current, current: old.current, atEdge: true };
      }
      return old;
    });
  }

  function changeSurface(next) {
    if (glass === next) return;
    drag.current = null;
    setGlass(next);
    setFrames(start);
  }

  function grab(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const pad = event.currentTarget;
    const box = pad.getBoundingClientRect();
    drag.current = { id: event.pointerId, origin: current, x: event.clientX, y: event.clientY, width: box.width, height: box.height };
    pad.setPointerCapture(event.pointerId);
  }
  function follow(event) {
    const from = drag.current;
    if (!from || from.id !== event.pointerId || !event.buttons) return;
    move(from.origin.x + Math.round((event.clientX - from.x) / (from.width * .11)),
      from.origin.y + Math.round((event.clientY - from.y) / (from.height * .15)));
  }
  function release(event) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }
  function arrowKey(event) {
    const step = steps[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    move(step.x, step.y, true);
  }

  let report = 'خال وسطِ هر دو عکس است. اول پیکان راست را بزن.';
  if (frames.atEdge) {
    report = 'ماوس به لبه‌ی این میز رسیده است. این بار تکان نخورد و دو عکس یکسان ماندند. جهت دیگری را امتحان کن.';
  } else if (glass) {
    report = dx || dy
      ? `دست به ${direction(dx, dy)} رفت. عکس‌ها یک‌رنگ ماندند. حسگرِ این ماوس حرکتی پیدا نکرد و نشانه سر جایش ماند.`
      : 'حالا روی شیشه‌ای صاف و شفاف هستی. پیکان راست را بزن. آیا نشانه هم می‌رود؟';
  } else if (dx || dy) {
    report = `ماوس و نشانه به ${direction(dx, dy)} رفتند. خال در عکس تازه به ${direction(-dx, -dy)} رفت.`;
  }

  return (
    <StoryGame name="mouse-eye" title="از چشم ماوس نگاه کن"
      searchAliases="چشم ماوس چه می‌بیند؟|چشم ماوس|حسگر ماوس|ماوس نوری|موس نوری|ماوس روی شیشه|پد ماوس|optical mouse|mouse sensor|mouse pad|mouse on glass"
      prompt="اول روی پد ماوس را بکش یا پیکان راست را بزن. بعد شیشه را انتخاب کن و همان حرکت را تکرار کن. هر بار از وسط شروع می‌کنی.">
      <div className="optical-surfaces" role="group" aria-label="سطح زیر ماوس">
        <button type="button" aria-pressed={!glass} onClick={() => changeSurface(false)}>
          <i className="optical-pad-sample" aria-hidden="true" /> پدِ نقش‌دار
        </button>
        <button type="button" aria-pressed={glass} onClick={() => changeSurface(true)}>
          <i className="optical-glass-sample" aria-hidden="true" /> شیشه‌ی شفاف
        </button>
      </div>
      <div className="optical-views">
        <div>
          <h5 id={padLabel}><Mouse size={17} aria-hidden="true" /> ماوس روی میز</h5>
          <div className="optical-pad story-mouse-table" data-surface={glass ? 'glass' : 'pad'} role="group" aria-labelledby={padLabel} tabIndex={0}
            onPointerDown={grab} onPointerMove={follow} onPointerUp={release} onPointerCancel={release}
            onLostPointerCapture={release} onKeyDown={arrowKey}>
            {!glass && <PadSurface />}
            <div className="optical-mouse" style={crosshair(current)} aria-hidden="true"><i /></div>
          </div>
        </div>
        <div>
          <h5><Monitor size={17} aria-hidden="true" /> نشانه روی صفحه</h5>
          <div className="optical-display" aria-hidden="true">
            <MousePointer2 className="optical-cursor" size={26} style={crosshair(glass ? middle : current)} />
          </div>
        </div>
      </div>
      <div className="optical-controls">
        <div className="optical-arrows" dir="ltr" role="group" aria-label="ماوس را یک قدم ببر">
          {Object.entries(steps).map(([key, { x, y, label, Icon }]) => (
            <button type="button" key={key} aria-label={'یک قدم به ' + label} title={label} onClick={() => move(x, y, true)}>
              <Icon size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <button className="optical-reset" type="button" onClick={() => setFrames(start)}><RotateCcw size={15} aria-hidden="true" /> از اول</button>
      </div>
      <div className="optical-frames">
        <SensorFrame title="عکسِ قبلیِ چشم ماوس" position={previous} glass={glass} />
        <SensorFrame title="عکسِ تازه‌ی چشم ماوس" position={current} glass={glass} />
      </div>
      <output>{report}</output>
    </StoryGame>
  );
}
