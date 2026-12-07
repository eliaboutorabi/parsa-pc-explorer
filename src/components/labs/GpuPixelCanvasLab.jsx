import React, { useState, useEffect, useRef } from 'react';
import { MonitorPlay, Palette, Gauge, Play, RotateCcw, Pause } from 'lucide-react';
import './learningLabs.css';
import './graphicsLab.css';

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

const fa = (number) => number.toLocaleString('fa');
const tabs = [
  { id: 'race', label: 'مسابقه‌ی نقاشی', title: 'کدام نقاش زودتر تصویر را رنگ می‌کند؟', Icon: Play },
  { id: 'rgb', label: 'ترکیب سه نور', title: 'با سه چراغ چه رنگی می‌سازی؟', Icon: Palette },
  { id: 'fps', label: 'حرکت توپ', title: 'چرا حرکت یک توپ نرم‌تر دیده می‌شود؟', Icon: Gauge },
];

function PixelRace() {
  const cpu = useRef(null);
  const gpu = useRef(null);
  const board = useRef(null);
  const [round, setRound] = useState(0);
  const [cpuDone, setCpuDone] = useState(false);
  const [gpuDone, setGpuDone] = useState(false);

  useEffect(() => {
    const contexts = [cpu.current.getContext('2d'), gpu.current.getContext('2d')];
    const cell = cpu.current.width / GRID_W;
    const count = GRID_W * GRID_H;
    for (const ctx of contexts) {
      ctx.fillStyle = '#151b30';
      ctx.fillRect(0, 0, GRID_W * cell, GRID_H * cell);
      for (let i = 0; i < count; i++) {
        const x = i % GRID_W;
        const y = Math.floor(i / GRID_W);
        // A faint pencil guide shows the picture each painter will fill in.
        const color = pixelColorAt(x, y);
        const red = parseInt(color.slice(1, 3), 16);
        const green = parseInt(color.slice(3, 5), 16);
        const shade = 38 + Math.round((red + green) * .11);
        ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 22})`;
        ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
      }
    }
    setCpuDone(false);
    setGpuDone(false);
    if (!round) return;

    const painted = [0, 0];
    let elapsed = 0;
    let previous = null;
    let frame;
    let visible = false;
    function draw(now) {
      elapsed += previous === null ? 0 : now - previous;
      previous = now;
      contexts.forEach((ctx, boardIndex) => {
        const target = Math.min(count, Math.floor(elapsed / 50) * (boardIndex ? 16 : 4));
        for (let i = painted[boardIndex]; i < target; i++) {
          // 131 and 336 are coprime, so each scattered cell is visited exactly once.
          const index = boardIndex ? (i * 131) % count : i;
          const x = index % GRID_W;
          const y = Math.floor(index / GRID_W);
          ctx.fillStyle = pixelColorAt(x, y);
          ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
        }
        if (target === count && painted[boardIndex] !== count) {
          if (boardIndex) setGpuDone(true);
          else setCpuDone(true);
        }
        painted[boardIndex] = target;
      });
      if (painted[0] < count) frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = null;
      if (visible && !document.hidden && painted[0] < count) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(board.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [round]);

  return (
    <div className="pw-lab-body" ref={board}>
      <p className="pw-lab-intro">هر دو نقاش یک آسمان را رنگ می‌کنند. پردازنده در هر نوبت چهار خانه را رنگ می‌کند. کارت گرافیک در همین بازی شانزده خانه را با هم رنگ می‌کند. مسابقه را شروع کن و هر دو بوم را نگاه کن.</p>
      <div className="pw-gpu-race-grid">
        {[['پردازنده', 'CPU', cpu, cpuDone], ['کارت گرافیک', 'GPU', gpu, gpuDone]].map(([name, chip, ref, done]) => (
          <div className={'pw-gpu-canvas-card' + (done ? ' is-winner' : '')} key={chip}>
            <div className="pw-gpu-canvas-hdr"><strong>{name} <bdi>{chip}</bdi></strong>
              <span aria-live="polite">{done ? 'نقاشی کامل شد' : round ? 'در حال رنگ کردن' : 'آماده'}</span>
            </div>
            <canvas ref={ref} width={312} height={182} className="pw-pixel-canvas" role="img" aria-label={'نقاشی آسمان با ' + name} />
          </div>
        ))}
      </div>
      <button type="button" className="pw-primary-btn graphics-run" onClick={() => setRound(n => n + 1)}>
        {round ? <RotateCcw size={17} /> : <Play size={17} />}
        {round ? 'تکرار مسابقه' : 'شروع مسابقه'}
      </button>
      {cpuDone && <p className="graphics-result" role="status">هر دو آسمان یک شکل شدند. کارت گرافیک زودتر تمام کرد چون در هر نوبت خانه‌های بیشتری را با هم رنگ کرد.</p>}
    </div>
  );
}

const channels = ['قرمز', 'سبز', 'آبی'];
const presets = [
  { name: 'زرد', values: [255,255,0] }, { name: 'سفید', values: [255,255,255] },
  { name: 'فیروزه‌ای', values: [0,225,240] }, { name: 'بنفش', values: [175,75,245] },
];

function ColorMixer({ values, setValues }) {
  const hex = '#' + values.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  return (
    <div className="pw-lab-body">
      <p className="pw-lab-intro">به سه چراغ از نزدیک نگاه کن. با کم و زیاد کردن نور هر چراغ، رنگ خانه‌ی کناری عوض می‌شود. «زرد» را بزن. کدام چراغ خاموش شد؟</p>
      <div className="graphics-mixer">
        <div className="graphics-lights">
          <figure><div className="pw-subpixel-lens" dir="ltr">
            {values.map((v,i) => <span key={channels[i]} className="pw-subpixel-bar" style={{backgroundColor: 'rgb(' + channels.map((_,j) => i === j ? v : 0).join(',') + ')'}} />)}
          </div><figcaption>سه چراغ از نزدیک</figcaption></figure>
          <figure><div className="pw-rgb-swatch" style={{backgroundColor: hex}}><span dir="ltr">{hex}</span></div><figcaption>رنگی که می‌بینی</figcaption></figure>
        </div>
        <div className="graphics-sliders">
          {channels.map((label, i) => (
            <label key={label} className="graphics-channel">
              <span><i aria-hidden="true" />{label}</span>
              <input className="pw-range" type="range" min="0" max="255" value={values[i]} aria-label={'شدت نور ' + label}
                onChange={e => setValues(values.map((v,j) => i === j ? Number(e.target.value) : v))} />
              <output>{fa(values[i])}</output>
            </label>
          ))}
          <div className="pw-rgb-presets">
            {presets.map(preset => <button key={preset.name} type="button" className="pw-ghost-btn" onClick={() => setValues(preset.values)}>{preset.name}</button>)}
          </div>
        </div>
      </div>
      <details className="graphics-code"><summary>صفر و یکِ این رنگ را ببین</summary>
        <p>هر چراغ هشت بیت دارد. از چپ، کدِ چراغ قرمز، سبز و آبی را می‌بینی.</p>
        <code dir="ltr">{values.map(v => v.toString(2).padStart(8,'0')).join('  ')}</code>
      </details>
    </div>
  );
}

function FrameRateTracks() {
  const panel = useRef(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="pw-lab-body" ref={panel}>
      <p className="pw-lab-intro">هر سه توپ هم‌زمان به انتهای راه می‌رسند. توپ اول را در هر ثانیه فقط ده بار می‌بینی. چشم از آن بردار و توپ آخر را دنبال کن. کدام حرکت تکه‌تکه به نظر می‌رسد؟</p>
      <div className="graphics-tracks" style={{'--track-play': playing && visible ? 'running' : 'paused'}}>
        {[10,30,60].map(fps => <div key={fps} className="graphics-track" style={{'--track-steps': fps * 4}}>
          <strong>{fa(fps)} تصویر در ثانیه</strong>
          <div className="graphics-rail" dir="ltr" aria-hidden="true"><div><i /></div></div>
        </div>)}
      </div>
      <button className="pw-ghost-btn graphics-run" type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)}>
        {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'مکث' : 'حرکت توپ‌ها'}
      </button>
    </div>
  );
}

export default function GpuPixelCanvasLab() {
  const [tab, setTab] = useState('race');
  const [values, setValues] = useState([235, 175, 55]);
  return (
    <div className="pw-lab learning-lab graphics-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker"><MonitorPlay size={15} aria-hidden="true" />کارگاه تصویر</span>
          <h4 className="pw-lab-title">{tabs.find(t => t.id === tab).title}</h4>
        </div>
        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش تصویر">
          {tabs.map(({id,label,Icon}) => <button key={id} type="button" role="tab" aria-selected={tab === id}
            className={'pw-seg-tab' + (tab === id ? ' is-active' : '')} onClick={() => setTab(id)}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>)}
        </div>
      </div>
      {tab === 'race' ? <PixelRace /> : tab === 'rgb' ? <ColorMixer values={values} setValues={setValues} /> : <FrameRateTracks />}
    </div>
  );
}
