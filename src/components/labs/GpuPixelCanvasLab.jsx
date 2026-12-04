import React, { useState, useEffect, useRef } from 'react';
import { MonitorPlay, Palette, Gauge, Play, RotateCcw } from 'lucide-react';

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

export default function GpuPixelCanvasLab() {
  const [tab, setTab] = useState('race'); // 'race' | 'rgb' | 'fps'

  // Tab 1: CPU vs GPU live canvas race
  const cpuCanvasRef = useRef(null);
  const gpuCanvasRef = useRef(null);
  const [raceRunId, setRaceRunId] = useState(1);
  const [cpuDoneMs, setCpuDoneMs] = useState(null);
  const [gpuDoneMs, setGpuDoneMs] = useState(null);

  // Tab 2: RGB Sub-pixel microscope
  const [rVal, setRVal] = useState(235);
  const [gVal, setGVal] = useState(175);
  const [bVal, setBVal] = useState(55);

  // Tab 3: Live 10 / 30 / 60 FPS Comparator
  const fpsCanvasRef = useRef(null);

  // Run CPU vs GPU painting race
  useEffect(() => {
    if (tab !== 'race') return;
    const cpuCanvas = cpuCanvasRef.current;
    const gpuCanvas = gpuCanvasRef.current;
    if (!cpuCanvas || !gpuCanvas) return;

    const cCtx = cpuCanvas.getContext('2d');
    const gCtx = gpuCanvas.getContext('2d');
    const cellW = cpuCanvas.width / GRID_W;
    const cellH = cpuCanvas.height / GRID_H;
    const total = GRID_W * GRID_H;

    cCtx.fillStyle = '#0d0906';
    cCtx.fillRect(0, 0, cpuCanvas.width, cpuCanvas.height);
    gCtx.fillStyle = '#0d0906';
    gCtx.fillRect(0, 0, gpuCanvas.width, gpuCanvas.height);

    setCpuDoneMs(null);
    setGpuDoneMs(null);

    const start = performance.now();
    let cpuPainted = 0;
    let gpuPainted = 0;
    let raf = 0;

    // Shuffle indices for GPU parallel spray
    const gpuOrder = Array.from({ length: total }, (_, i) => i);
    for (let i = gpuOrder.length - 1; i > 0; i--) {
      const j = (i * 17 + 7) % (i + 1);
      [gpuOrder[i], gpuOrder[j]] = [gpuOrder[j], gpuOrder[i]];
    }

    const step = (now) => {
      const elapsed = now - start;

      // CPU: 6 fast sequential cores painting ~2 pixels per frame
      if (cpuPainted < total) {
        const batch = 2;
        for (let k = 0; k < batch && cpuPainted < total; k++) {
          const idx = cpuPainted++;
          const x = idx % GRID_W;
          const y = Math.floor(idx / GRID_W);
          cCtx.fillStyle = pixelColorAt(x, y);
          cCtx.fillRect(x * cellW, y * cellH, cellW - 0.8, cellH - 0.8);
        }
        if (cpuPainted >= total) {
          setCpuDoneMs(Math.round(elapsed));
        }
      }

      // GPU: hundreds of parallel cores painting ~36 pixels per frame simultaneously
      if (gpuPainted < total) {
        const batch = 34;
        for (let k = 0; k < batch && gpuPainted < total; k++) {
          const idx = gpuOrder[gpuPainted++];
          const x = idx % GRID_W;
          const y = Math.floor(idx / GRID_W);
          gCtx.fillStyle = pixelColorAt(x, y);
          gCtx.fillRect(x * cellW, y * cellH, cellW - 0.8, cellH - 0.8);
        }
        if (gpuPainted >= total) {
          setGpuDoneMs(Math.round(elapsed));
        }
      }

      if (cpuPainted < total || gpuPainted < total) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [tab, raceRunId]);

  // Run 10 / 30 / 60 FPS motion comparator
  useEffect(() => {
    if (tab !== 'fps') return;
    const canvas = fpsCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const lanes = [
      { fps: 10, label: '10 FPS (بسیار کُند و بریده‌بریده)', color: '#d5725f', y: 36, lastT: 0, x: 40 },
      { fps: 30, label: '30 FPS (معمولی)', color: '#d4a359', y: 100, lastT: 0, x: 40 },
      { fps: 60, label: '60+ FPS (نرم و روان با RTX 5060 Ti)', color: '#67b177', y: 164, lastT: 0, x: 40 },
    ];

    let raf = 0;
    const draw = (now) => {
      ctx.fillStyle = '#0d0906';
      ctx.fillRect(0, 0, W, H);

      // Subtle guide tracks
      lanes.forEach((lane) => {
        const interval = 1000 / lane.fps;
        if (now - lane.lastT >= interval) {
          lane.lastT = now;
          const t = (now * 0.00045) % 1;
          lane.x = 34 + t * (W - 68);
        }

        // Track line
        ctx.strokeStyle = 'rgba(236, 229, 216, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(24, lane.y + 12);
        ctx.lineTo(W - 24, lane.y + 12);
        ctx.stroke();

        // Label
        ctx.fillStyle = '#d6cab4';
        ctx.font = '600 12px Vazirmatn, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lane.label, W / 2, lane.y - 8);

        // Glowing orb / rocket
        ctx.save();
        ctx.shadowColor = lane.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.arc(lane.x, lane.y + 12, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [tab]);

  const hexColor =
    '#' +
    [rVal, gVal, bVal]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();

  return (
    <div className="pw-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <MonitorPlay size={14} aria-hidden="true" />
            آزمایشگاهِ کارت گرافیک، پیکسلِ RGB و نرخِ فریم
          </span>
          <h4 className="pw-lab-title">کدام نقاش زودتر تصویر را رنگ می‌کند؟</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'race'}
            className={`pw-seg-tab ${tab === 'race' ? 'is-active' : ''}`}
            onClick={() => setTab('race')}
          >
            <Play size={14} aria-hidden="true" />
            <span>۱. مسابقهٔ CPU و GPU</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rgb'}
            className={`pw-seg-tab ${tab === 'rgb' ? 'is-active' : ''}`}
            onClick={() => setTab('rgb')}
          >
            <Palette size={14} aria-hidden="true" />
            <span>۲. میکروسکوپِ پیکسلِ RGB</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fps'}
            className={`pw-seg-tab ${tab === 'fps' ? 'is-active' : ''}`}
            onClick={() => setTab('fps')}
          >
            <Gauge size={14} aria-hidden="true" />
            <span>۳. مقایسهٔ ۱۰ تا ۶۰ FPS</span>
          </button>
        </div>
      </div>

      {tab === 'race' && (
        <div className="pw-lab-body">
          <div className="pw-race-top">
            <p className="pw-lab-intro">از ستون اول شروع کن و ببین خانه‌ها چطور رنگ می‌گیرند. حالا بوم کناری را نگاه کن. آنجا چند بخش با هم رنگ می‌گیرند. اگر چشم از یکی برداشتی و مسابقه تمام شد، دکمه‌ی تکرار را بزن.</p>
            <button
              type="button"
              className="pw-primary-btn"
              onClick={() => setRaceRunId((n) => n + 1)}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>تکرارِ مسابقهٔ نقاشی</span>
            </button>
          </div>

          <div className="pw-gpu-race-grid">
            <div className="pw-gpu-canvas-card">
              <div className="pw-gpu-canvas-hdr">
                <strong>پردازنده (CPU — ۶ هستهٔ متوالی)</strong>
                <span className="pw-tabular" dir="ltr">
                  {cpuDoneMs ? `${(cpuDoneMs / 1000).toFixed(2)}s` : 'در حال نقاشی...'}
                </span>
              </div>
              <canvas
                ref={cpuCanvasRef}
                width={312}
                height={182}
                className="pw-pixel-canvas"
              />
            </div>

            <div className="pw-gpu-canvas-card is-winner">
              <div className="pw-gpu-canvas-hdr">
                <strong>کارت گرافیک (RTX 5060 Ti — پردازشِ موازی)</strong>
                <span className="pw-tabular" dir="ltr">
                  {gpuDoneMs ? `${(gpuDoneMs / 1000).toFixed(2)}s — تمام!` : 'در حال نقاشی...'}
                </span>
              </div>
              <canvas
                ref={gpuCanvasRef}
                width={312}
                height={182}
                className="pw-pixel-canvas"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'rgb' && (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">فرض کن سه چراغ کوچک به یک جا نور می‌اندازند. اول فقط قرمز را زیاد کن. بعد کم‌کم نور آبی را هم اضافه کن و به رنگی که می‌سازی نگاه کن. اگر همه‌ی چراغ‌ها را خاموش کنی، چه می‌بینی؟</p>
          <div className="story-light-mix" role="img" aria-label={`نور قرمز ${rVal}، سبز ${gVal}، آبی ${bVal}`}>
            <span style={{backgroundColor: `rgb(${rVal},0,0)`}} />
            <span style={{backgroundColor: `rgb(0,${gVal},0)`}} />
            <span style={{backgroundColor: `rgb(0,0,${bVal})`}} />
          </div>

          <div className="pw-rgb-presets">
            <button type="button" className="pw-ghost-btn" onClick={() => { setRVal(255); setGVal(255); setBVal(0); }}>
              رازِ رنگِ زرد (قرمز + سبز)
            </button>
            <button type="button" className="pw-ghost-btn" onClick={() => { setRVal(255); setGVal(255); setBVal(255); }}>
              سفیدِ خالص (هر سه ۲۵۵)
            </button>
            <button type="button" className="pw-ghost-btn" onClick={() => { setRVal(0); setGVal(225); setBVal(240); }}>
              فیروزه‌ای
            </button>
            <button type="button" className="pw-ghost-btn" onClick={() => { setRVal(175); setGVal(75); setBVal(245); }}>
              بنفشِ فضایی
            </button>
          </div>

          <div className="pw-rgb-grid">
            <div className="pw-rgb-sliders">
              <div className="pw-rgb-row">
                <span style={{ color: '#f87171' }}>قرمز (R)</span>
                <input
                  type="range"
                  min="0"
                  max="255"
                  aria-label="شدت نور قرمز"
                  value={rVal}
                  onChange={(e) => setRVal(Number(e.target.value))}
                  className="pw-range"
                />
                <code dir="ltr" className="pw-tabular">{rVal}</code>
              </div>
              <div className="pw-rgb-row">
                <span style={{ color: '#4ade80' }}>سبز (G)</span>
                <input
                  type="range"
                  min="0"
                  max="255"
                  aria-label="شدت نور سبز"
                  value={gVal}
                  onChange={(e) => setGVal(Number(e.target.value))}
                  className="pw-range"
                />
                <code dir="ltr" className="pw-tabular">{gVal}</code>
              </div>
              <div className="pw-rgb-row">
                <span style={{ color: '#60a5fa' }}>آبی (B)</span>
                <input
                  type="range"
                  min="0"
                  max="255"
                  aria-label="شدت نور آبی"
                  value={bVal}
                  onChange={(e) => setBVal(Number(e.target.value))}
                  className="pw-range"
                />
                <code dir="ltr" className="pw-tabular">{bVal}</code>
              </div>
              <div className="pw-rgb-binary-box" dir="ltr">
                <span>24-Bit Pixel Code:</span>
                <code>
                  {rVal.toString(2).padStart(8, '0')}{' '}
                  {gVal.toString(2).padStart(8, '0')}{' '}
                  {bVal.toString(2).padStart(8, '0')}
                </code>
              </div>
            </div>

            <div className="pw-rgb-preview-wrap">
              {/* Subpixel magnified lens */}
              <div className="pw-subpixel-lens" aria-label="نمای میکروسکوپی سه زیرپیکسل">
                <div
                  className="pw-subpixel-bar"
                  style={{ backgroundColor: `rgb(${rVal}, 0, 0)` }}
                />
                <div
                  className="pw-subpixel-bar"
                  style={{ backgroundColor: `rgb(0, ${gVal}, 0)` }}
                />
                <div
                  className="pw-subpixel-bar"
                  style={{ backgroundColor: `rgb(0, 0, ${bVal})` }}
                />
              </div>
              <div
                className="pw-rgb-swatch"
                style={{ backgroundColor: hexColor }}
              >
                <span dir="ltr">{hexColor}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'fps' && (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">این سه توپ با یک سرعت جلو می‌روند. کدام یکی نرم‌تر حرکت می‌کند؟ آن توپ را با عکس‌های بیشتری نشان می‌دهیم.</p>
          <canvas
            ref={fpsCanvasRef}
            width={620}
            height={208}
            className="pw-fps-canvas"
          />
        </div>
      )}
    </div>
  );
}
