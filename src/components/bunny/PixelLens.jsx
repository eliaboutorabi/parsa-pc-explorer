import React, { useLayoutEffect, useRef } from 'react';
import { ScanSearch, StepForward } from 'lucide-react';
import './pixelLens.css';

function Crop({ frames, image, label, grid }) {
  const canvas = useRef(null);
  useLayoutEffect(() => {
    canvas.current.getContext('2d')?.putImageData(image, -frames.left, -frames.top);
  }, [frames, image]);
  return <figure>
    <figcaption>{label}</figcaption>
    <div className="bunny-pixel-map" style={{ '--cols': frames.width, '--rows': frames.height }} data-grid={grid}>
      <canvas ref={canvas} width={frames.width} height={frames.height} role="img" aria-label={label + '، نمای بزرگ‌شدهٔ خرگوش'} />
      {frames.sample && <i aria-hidden="true" style={{ '--x': frames.sample.x, '--y': frames.sample.y }} />}
    </div>
  </figure>;
}

export default function PixelLens({ frames, grid, manual, jumpLabel, onMove }) {
  if (!frames) return null;
  return <section className="bunny-pixel-lens" aria-label="ذره‌بین پیکسل‌ها">
    <div className="bunny-pixel-copy">
      <h4><ScanSearch size={18} aria-hidden="true" />ذره‌بین پیکسل‌ها</h4>
      <p>کادر سفیدِ دشت را بزرگ کرده‌ایم. هر خانه یک پیکسل است. جای یک خانه را در دو قاب نگاه کن. رنگش چه تغییری کرد؟</p>
      <output aria-live={manual ? 'polite' : 'off'}>
        {frames.cameraMoved && 'دوربین با خرگوش راه رفت. به دشتِ پشت سرش نگاه کن. '}
        {frames.changes
          ? `${frames.changes.toLocaleString('fa-IR')} پیکسل در این تکه تغییر کرد. یکی را با دورخط زرد پیدا کن.`
          : 'این دو قاب هنوز یکسان‌اند. با حرکت خرگوش، رنگ بعضی خانه‌ها عوض می‌شود.'}
      </output>
      {manual && <button type="button" className="bunny-lens-step" onClick={onMove}>
        <StepForward size={16} aria-hidden="true" />{jumpLabel}
      </button>}
    </div>
    <div className="bunny-pixel-pair">
      <Crop frames={frames} image={frames.before} label="قاب قبلی" grid={grid} />
      <Crop frames={frames} image={frames.now} label="قاب کنونی" grid={grid} />
    </div>
  </section>;
}
