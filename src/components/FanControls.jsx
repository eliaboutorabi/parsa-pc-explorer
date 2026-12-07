import { Fan, Sparkles } from 'lucide-react';

export const defaultFanMotion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function FanControls({ lit, onLight, spinning, onSpin }) {
  return (
    <>
      {onLight && (
        <button type="button" className={`pw-pill-btn ${lit ? 'is-active' : ''}`}
          aria-label="چراغ فن" aria-pressed={lit} onClick={() => onLight(!lit)}>
          <Sparkles size={14} aria-hidden="true"/><span>{lit ? 'چراغ فن روشن' : 'چراغ فن خاموش'}</span>
        </button>
      )}
      {onSpin && (
        <button type="button" className={`pw-pill-btn ${spinning ? 'is-active' : ''}`}
          aria-label="چرخش فن" aria-pressed={spinning} onClick={() => onSpin(!spinning)}>
          <Fan size={14} aria-hidden="true"/><span>{spinning ? 'فن می‌چرخد' : 'فن ایستاده'}</span>
        </button>
      )}
    </>
  );
}
