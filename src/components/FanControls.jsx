import { useEffect, useState } from 'react';
import { Fan, Sparkles } from 'lucide-react';

const motionPreference = '(prefers-reduced-motion: reduce)';
export const defaultFanMotion = () => !window.matchMedia(motionPreference).matches;

export function useFanMotion() {
  const [spinning, setSpinning] = useState(defaultFanMotion);
  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    function pauseIfReduced(preference) {
      if (preference.matches) setSpinning(false);
    }
    media.addEventListener('change', pauseIfReduced);
    pauseIfReduced(media);
    return () => media.removeEventListener('change', pauseIfReduced);
  }, []);
  return [spinning, setSpinning];
}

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
