import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FlagTriangleRight, Power, RotateCcw } from 'lucide-react';
import { StoryGame } from './StoryGame';
import './batteryCar.css';

export function BatteryCar() {
  const [cells, setCells] = useState([false, false]);
  const [switchOn, setSwitchOn] = useState(false);
  const [arrived, setArrived] = useState(false);
  const car = useRef(null);
  const ride = useRef(null);
  const count = cells.filter(Boolean).length;
  const moving = count === 2 && switchOn && !arrived;

  function clearTrip() {
    if (!ride.current) return;
    ride.current.onfinish = null;
    ride.current.cancel();
    ride.current = null;
  }

  useEffect(() => clearTrip, []);
  useLayoutEffect(() => {
    if (!moving) {
      const animation = ride.current;
      if (animation) {
        const stoppedAt = animation.currentTime;
        animation.pause();
        if (stoppedAt !== null) animation.currentTime = stoppedAt;
      }
      return;
    }
    function finish() {
      setArrived(true);
      setSwitchOn(false);
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    if (!ride.current) {
      ride.current = car.current.animate([{ left: '6%' }, { left: 'var(--battery-finish)' }], {
        duration: 6500, easing: 'linear', fill: 'forwards',
      });
      ride.current.onfinish = finish;
    }
    ride.current.play();
  }, [moving]);

  function toggleMotor() {
    if (arrived) {
      clearTrip();
      setArrived(false);
    }
    setSwitchOn(on => !on);
  }

  function reset() {
    clearTrip();
    setCells([false, false]);
    setSwitchOn(false);
    setArrived(false);
  }

  let feedback = 'کلید موتور خاموش است. دو جای باتری را پیدا کن.';
  if (arrived) feedback = 'ماشین به پرچم رسید و موتور ایستاد. یک دور دیگر برو و این بار وسط راه یک باتری را بردار.';
  else if (moving) feedback = 'راه برق از هر دو باتری و موتور می‌گذرد و به باتری‌ها برمی‌گردد. یک باتری را بردار و حرکت را ببین.';
  else if (switchOn) feedback = count === 0
    ? 'کلید روشن است، اما جای هر دو باتری خالی است. هنوز راه کاملی برای برق نداریم.'
    : 'یک جای باتری خالی است. ماشین می‌ایستد چون راه برق قطع شده. باتری دیگر را بگذار تا راه کامل شود.';
  else if (count === 2) feedback = 'هر دو باتری سر جایشان هستند. کلید موتور را روشن کن تا راه برق کامل شود.';
  else if (count === 1) feedback = 'یک باتری در جاست. باتری دوم و کلید روشن لازم‌اند تا موتور بچرخد.';

  return (
    <StoryGame name="batteries" title="با دو باتری تا پرچم برو"
      prompt="باتری‌ها و کلید موتور دست تو هستند. امتحان کن ماشین با یک باتری چه می‌کند، بعد باتری دوم را بگذار.">
      <div className="battery-road" aria-hidden="true">
        <FlagTriangleRight className="battery-flag" size={32} />
        <svg ref={car} viewBox="0 0 62 32" className="battery-car-token" data-arrived={arrived}>
          <path d="M5 15l6-2 6-9h19l8 9 11 2q4 1 4 6v4H3v-6z" fill="#efa54f" stroke="#53384d" strokeWidth="2"/>
          <path d="m17 12 4-6h8v6zm15 0V6h3l6 6z" fill="#d8edf7"/>
          <path d="M53 17h5v4h-5z" fill="#fff2a8"/>
          {[16, 46].map(x => <g key={x}><circle cx={x} cy="25" r="6" fill="#343149"/><circle cx={x} cy="25" r="2.6" fill="#c5c8d6"/></g>)}
        </svg>
      </div>
      <div className="battery-deck">
        <div className="battery-holder" role="group" aria-label="دو جای باتری ماشین">
          {cells.map((installed, i) => <button key={i} type="button" aria-pressed={installed} onClick={() => setCells(old => old.map((v, n) => i === n ? !v : v))}>
            <span className="battery-slot" aria-hidden="true">{installed && <i><b>+</b></i>}</span>
            <span><strong>{i === 0 ? 'باتری اول' : 'باتری دوم'}</strong><small>{installed ? 'در جای خودش' : 'جای خالی'}</small></span>
          </button>)}
        </div>
        <div className="battery-actions">
          <button type="button" onClick={toggleMotor} aria-pressed={switchOn}>
            <Power size={16} aria-hidden="true" />{arrived ? 'یک دور دیگر' : switchOn ? 'موتور را خاموش کن' : 'موتور را روشن کن'}
          </button>
          <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> از اول</button>
        </div>
      </div>
      <output aria-live="polite">{feedback}</output>
    </StoryGame>
  );
}
