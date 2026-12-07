import React, { useEffect, useRef } from 'react';

/**
 * Port of TerminalVibes's BackgroundPixels.svelte:
 * A soft, living fabric of phosphor/amber pixels behind the entire app
 * that breathes gently and ripples when the user moves the cursor.
 */
export default function BackgroundPixels({ theme = 'dark' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const CELL = 13;
    const DOT = 11;
    let cols = 0;
    let rows = 0;
    let fx1 = new Float32Array(0);
    let fx2 = new Float32Array(0);
    let fy1 = new Float32Array(0);
    let fy2 = new Float32Array(0);
    let speckle = new Float32Array(0);
    let rafId = 0;
    let mouseX = -9999;
    let mouseY = -9999;

    function hash(n) {
      let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      fx1 = new Float32Array(cols);
      fx2 = new Float32Array(cols);
      fy1 = new Float32Array(rows);
      fy2 = new Float32Array(rows);
      speckle = new Float32Array(cols * rows);
      for (let i = 0; i < speckle.length; i++) {
        speckle[i] = (hash(i + 17) - 0.5) * 0.9;
      }
    }

    resize();
    window.addEventListener('resize', resize);

    function onPointerMove(e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const isDark = theme === 'dark';
    const rCol = isDark ? 154 : 103;
    const gCol = isDark ? 144 : 93;
    const bCol = isDark ? 201 : 127;
    const ceiling = isDark ? 0.048 : 0.038;

    function frame(now) {
      const t = now * 0.00045;
      ctx.clearRect(0, 0, cols * CELL, rows * CELL);

      for (let x = 0; x < cols; x++) {
        fx1[x] = Math.sin(x * 0.09 + t * 1.1) + Math.cos(x * 0.04 - t * 0.7);
        fx2[x] = Math.cos(x * 0.06 - t * 0.9);
      }
      for (let y = 0; y < rows; y++) {
        fy1[y] = Math.cos(y * 0.08 - t * 0.95) + Math.sin(y * 0.035 + t * 0.6);
        fy2[y] = Math.sin(y * 0.07 + t * 0.8);
      }

      for (let y = 0; y < rows; y++) {
        const py = y * CELL;
        const rowOff = y * cols;
        const y1 = fy1[y];
        const y2 = fy2[y];
        for (let x = 0; x < cols; x++) {
          const px = x * CELL;
          const raw = fx1[x] * y1 * 0.5 + fx2[x] * y2 * 0.5 + speckle[rowOff + x];
          let v = (raw - 0.75) / 1.15;
          if (v < 0) v = 0;
          if (v > 1) v = 1;
          v = v * v * (3 - 2 * v) * 0.55;

          const dx = px - mouseX;
          const dy = py - mouseY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16000) {
            v = Math.min(1, v + Math.exp(-d2 / 5500) * 0.55);
          }

          if (v > 0.02) {
            const alpha = (v * ceiling).toFixed(3);
            ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
            ctx.fillRect(px, py, DOT, DOT);
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="tv-bg-pixels"
    />
  );
}
