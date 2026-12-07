import React, { useEffect, useRef } from 'react';

const CELL = 13;
const AMBIENT_INTERVAL = 1000 / 15;

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export default function BackgroundPixels({ theme = 'dark' }) {
  const canvasRef = useRef(null);
  const pointer = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const [red, green, blue, ceiling] = theme === 'dark' ? [154, 144, 201, 0.048] : [103, 93, 127, 0.038];
    let cols = 0;
    let rows = 0;
    let fx1, fx2, fy1, fy2;
    let speckle;
    let raster;
    let raf = 0;
    let timer = 0;

    function sizeGrid() {
      const width = Math.max(1, Math.ceil(window.innerWidth / CELL));
      const height = Math.max(1, Math.ceil(window.innerHeight / CELL));
      if (width === cols && height === rows) return;
      cols = width;
      rows = height;
      // A sample represents one 13 CSS-pixel cell at every display density.
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = cols * CELL + 'px';
      canvas.style.height = rows * CELL + 'px';
      fx1 = new Float32Array(cols);
      fx2 = new Float32Array(cols);
      fy1 = new Float32Array(rows);
      fy2 = new Float32Array(rows);
      speckle = new Float32Array(cols * rows);
      raster = ctx.createImageData(cols, rows);
      for (let i = 0; i < speckle.length; i++) {
        speckle[i] = (hash(i + 17) - 0.5) * 0.9;
        raster.data[i * 4] = red;
        raster.data[i * 4 + 1] = green;
        raster.data[i * 4 + 2] = blue;
      }
    }

    function draw(now) {
      raf = 0;
      sizeGrid();
      const t = now * 0.00045;
      for (let x = 0; x < cols; x++) {
        fx1[x] = Math.sin(x * 0.09 + t * 1.1) + Math.cos(x * 0.04 - t * 0.7);
        fx2[x] = Math.cos(x * 0.06 - t * 0.9);
      }
      for (let y = 0; y < rows; y++) {
        fy1[y] = Math.cos(y * 0.08 - t * 0.95) + Math.sin(y * 0.035 + t * 0.6);
        fy2[y] = Math.sin(y * 0.07 + t * 0.8);
      }
      const { x: mouseX, y: mouseY } = pointer.current;
      for (let y = 0; y < rows; y++) {
        const dy = y * CELL - mouseY;
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          const raw = fx1[x] * fy1[y] * 0.5 + fx2[x] * fy2[y] * 0.5 + speckle[i];
          let v = Math.max(0, Math.min(1, (raw - 0.75) / 1.15));
          v = v * v * (3 - 2 * v) * 0.55;
          const dx = x * CELL - mouseX;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000) v = Math.min(1, v + Math.exp(-d2 / 5500) * 0.55);
          raster.data[i * 4 + 3] = v > 0.02 ? Math.round(v * ceiling * 1000) * 0.255 : 0;
        }
      }
      ctx.putImageData(raster, 0, 0);
      timer = window.setTimeout(requestDraw, AMBIENT_INTERVAL);
    }

    function requestDraw() {
      if (raf || document.hidden || motion.matches) return;
      window.clearTimeout(timer);
      raf = window.requestAnimationFrame(draw);
    }

    function stop() {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
      raf = 0;
    }

    function syncPlayback() {
      stop();
      canvas.hidden = motion.matches;
      requestDraw();
    }

    function move(event) {
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      requestDraw();
    }

    syncPlayback();
    window.addEventListener('resize', requestDraw);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', syncPlayback);
    return () => {
      stop();
      window.removeEventListener('resize', requestDraw);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', syncPlayback);
      motion.removeEventListener('change', syncPlayback);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className="tv-bg-pixels" />;
}
