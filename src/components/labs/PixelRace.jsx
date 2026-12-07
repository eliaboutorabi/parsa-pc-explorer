import React, { useEffect, useRef, useState } from 'react';
import { useGraphicsCheckpoint } from './useGraphicsCheckpoint';
import GraphicsActionButton from './GraphicsActionButton';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

const GRID_W = 24;
const GRID_H = 14;

function pixelColorAt(x, y) {
  // Rich pixel-art twilight mountain & rocket sky scene
  if (y < 7) {
    // Twilight gradient sky + stars
    if ((x === 3 && y === 1) || (x === 18 && y === 2) || (x === 11 && y === 1)) {
      return '#fef08a';
    }
    if (x >= 15 && x <= 17 && y >= 2 && y <= 4) {
      return '#f59e0b'; // Moon
    }
    return y < 4 ? '#1e1b4b' : '#312e81';
  }
  // Mountain silhouette
  const ridge = 9 + Math.round(Math.sin(x * 0.45) * 2.2);
  if (y < ridge) {
    return '#4c1d95';
  }
  if (y === ridge) {
    return '#d4a359'; // sunlit mountain rim
  }
  if (y < 12) {
    return x % 2 === 0 ? '#14532d' : '#166534'; // pine forest
  }
  return '#1e3a8a'; // shimmering lake
}

const count = GRID_W * GRID_H;
const lastTurn = count / 4;
const fa = (n) => n.toLocaleString('fa');
const colors = Array.from({ length: count }, (_, i) => pixelColorAt(i % GRID_W, Math.floor(i / GRID_W)));
const guides = colors.map(color => {
  const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16);
  const shade = 38 + Math.round((r + g) * .11);
  return `rgb(${shade}, ${shade + 8}, ${shade + 22})`;
});

function PaintBoard({ name, chip, batch, turn }) {
  const canvas = useRef(null);
  const previous = useRef(null);
  const filled = Math.min(count, turn * batch);
  const finished = filled === count;
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx) return;
    const size = canvas.current.width / GRID_W;
    function paint(index, color) {
      ctx.fillStyle = color;
      ctx.fillRect((index % GRID_W) * size, Math.floor(index / GRID_W) * size, size - 1, size - 1);
    }
    if (previous.current === null || previous.current > filled) {
      ctx.fillStyle = '#151b30';
      ctx.fillRect(0, 0, canvas.current.width, canvas.current.height);
      guides.forEach((color, index) => paint(index, color));
      previous.current = 0;
    }
    for (let i = previous.current; i < filled; i++) {
      // The graphics workers visit different areas. 131 is coprime to 336.
      const index = batch === 4 ? i : (i * 131) % count;
      paint(index, colors[index]);
    }
    previous.current = filled;
  }, [batch, filled]);

  return (
    <div className={'pw-gpu-canvas-card' + (finished ? ' is-winner' : '')}>
      <div className="pw-gpu-canvas-hdr"><strong>{name} <bdi>{chip}</bdi></strong>
        <span>{filled === 0 ? 'آماده' : finished ? `در ${fa(count / batch)} نوبت کامل شد` : `${fa(filled)} از ${fa(count)} خانه`}</span>
      </div>
      <canvas ref={canvas} width={312} height={182} className="pw-pixel-canvas" role="img"
        aria-label={`نقاشی آسمان با ${name}، ${fa(filled)} از ${fa(count)} خانه رنگ شده`} />
    </div>
  );
}

export default function PixelRace({ active }) {
  const panel = useRef(null);
  const [turn, setTurn] = useGraphicsCheckpoint('race', 0,
    value => Number.isInteger(value) && value >= 0 && value <= lastTurn);
  const [auto, setAuto] = useState(false);
  const finished = turn === lastTurn;
  const playing = auto && !finished;

  useEffect(() => {
    if (!playing || !active) return;
    let visible = false, timer;
    function syncClock() {
      clearInterval(timer);
      if (visible && !document.hidden) timer = setInterval(() => setTurn(n => Math.min(n + 1, lastTurn)), 75);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncClock(); });
    observer.observe(panel.current);
    document.addEventListener('visibilitychange', syncClock);
    return () => { clearInterval(timer); observer.disconnect(); document.removeEventListener('visibilitychange', syncClock); };
  }, [playing, active]);

  function toggle() {
    if (finished) setTurn(0);
    setAuto(!playing);
  }
  return (
    <div className="pw-lab-body" ref={panel}>
      <p className="pw-lab-intro">در این بازی، پردازنده در هر نوبت چهار خانه و کارت گرافیک شانزده خانه از همان آسمان را رنگ می‌کند. اول «یک نوبت جلو» را بزن و خانه‌ها را بشمار. بعد بگذار مسابقه خودش ادامه پیدا کند.</p>
      <div className="pw-gpu-race-grid">
        <PaintBoard name="پردازنده" chip="CPU" batch={4} turn={turn} />
        <PaintBoard name="کارت گرافیک" chip="GPU" batch={16} turn={turn} />
      </div>
      <div className="graphics-controls">
        <button type="button" className="pw-primary-btn graphics-run" onClick={toggle}>
          {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'مکث' : finished ? 'مسابقهٔ دوباره' : turn ? 'ادامهٔ مسابقه' : 'شروع مسابقه'}
        </button>
        <GraphicsActionButton className="pw-ghost-btn graphics-step" disabled={playing || finished} onClick={() => setTurn(n => Math.min(n + 1, lastTurn))}>
          <StepForward size={16} /> یک نوبت جلو
        </GraphicsActionButton>
        <GraphicsActionButton className="pw-ghost-btn graphics-reset" disabled={!turn && !playing} onClick={() => { setAuto(false); setTurn(0); }}>
          <RotateCcw size={15} /> از اول
        </GraphicsActionButton>
        <output aria-live="off">نوبت {fa(turn)}</output>
      </div>
      {finished && <p className="graphics-result" role="status">هر دو بوم همان ۳۳۶ خانه را دارند. کارت گرافیک این بازی در ۲۱ نوبت تمام کرد. پردازنده برای همان تصویر ۸۴ نوبت وقت خواست.</p>}
    </div>
  );
}
