import { useEffect, useState } from 'react';
import { FlagTriangleRight, Power, RotateCcw, StepForward } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';
import useRaceClock from '../useRaceClock';
import BatteryCircuit from './BatteryCircuit';
import './batteryCar.css';

const tripTime = 10000;
const landmarks = { 0: 'ابتدای راه', 25: 'یک‌چهارم راه', 50: 'نصف راه', 75: 'سه‌چهارم راه', 100: 'کنار پرچم' };

export function BatteryCar({ active }) {
  const [cells, setCells] = useState([false, false]);
  const [switchOn, setSwitchOn] = useState(false);
  const [stepChoice, setStepChoice] = useState(null);
  const count = cells.filter(Boolean).length;
  const { panel, elapsed, reduced, seek, play, pause } = useRaceClock(active && count === 2 && switchOn, tripTime);
  const manual = stepChoice ?? reduced;
  const arrived = elapsed >= tripTime;
  const closed = switchOn && !arrived;
  const powered = count === 2 && closed;
  const percent = Math.floor(100 * elapsed / tripTime);
  const distance = landmarks[percent] ?? `${fa(percent)} درصدِ راه`;

  useEffect(() => {
    if (powered && !manual) play();
    else pause();
  }, [powered, manual, play, pause]);

  function toggleSwitch() {
    if (arrived) {
      seek(0);
      setSwitchOn(true);
    } else setSwitchOn(!switchOn);
  }

  function reset() {
    seek(0);
    setCells([false, false]);
    setSwitchOn(false);
  }

  let feedback = 'کلید موتور خاموش است. دو جای باتری را پیدا کن.';
  if (arrived) feedback = 'ماشین به پرچم رسید و موتور ایستاد. یک دور دیگر برو و این بار وسط راه یک باتری را بردار.';
  else if (powered && manual) feedback = percent > 0
    ? `ماشین ${distance} را رفته است. اگر یک باتری را برداری، همین‌جا می‌ایستد.`
    : 'راه برق کامل است. «یک تکه از راه» را بزن. وسط راه یک باتری را بردار و دوباره امتحان کن.';
  else if (powered) feedback = 'راه برق از هر دو باتری و موتور می‌گذرد و به باتری‌ها برمی‌گردد. یک باتری را بردار و حرکت را ببین.';
  else if (closed) feedback = count === 0
    ? 'کلید روشن است، اما جای هر دو باتری خالی است. هنوز راه کاملی برای برق نداریم.'
    : 'یک جای باتری خالی است. ماشین می‌ایستد چون راه برق قطع شده. باتری دیگر را بگذار تا راه کامل شود.';
  else if (count === 2) feedback = 'هر دو باتری سر جایشان هستند. کلید موتور را روشن کن تا راه برق کامل شود.';
  else if (count === 1) feedback = 'یک باتری در جاست. باتری دوم و کلید روشن لازم‌اند تا موتور بچرخد.';
  if (!powered && !arrived && percent > 0) feedback += ` ماشین ${distance} را رفته است.`;

  return (
    <StoryGame name="batteries" title="با دو باتری تا پرچم برو" searchAliases="ماشین باتری‌دار|ماشین اسباب‌بازی|مدار باتری و موتور|راه برق ماشین"
      prompt="کلید را روشن کن و یک باتری بگذار. زیر ماشین، جای خالی را پیدا کن. باتری دوم را بگذار تا موتور بچرخد. اگر وسط راه یک باتری را برداری چه می‌شود؟">
      <div className="battery-road" ref={panel} role="progressbar" aria-label="راه ماشین تا پرچم"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={distance}>
        <FlagTriangleRight className="battery-flag" size={32} />
        <div className="battery-lane"><svg viewBox="0 0 62 32" className="battery-car-token" style={{ left: `${elapsed / tripTime * 100}%` }}>
          <path d="M5 15l6-2 6-9h19l8 9 11 2q4 1 4 6v4H3v-6z" fill="#efa54f" stroke="#53384d" strokeWidth="2"/>
          <path d="m17 12 4-6h8v6zm15 0V6h3l6 6z" fill="#d8edf7"/>
          <path d="M53 17h5v4h-5z" fill="#fff2a8"/>
          {[16, 46].map(x => <g key={x}><circle cx={x} cy="25" r="6" fill="#343149"/><circle cx={x} cy="25" r="2.6" fill="#c5c8d6"/></g>)}
        </svg></div>
      </div>
      <div className="battery-workbench">
        <div className="battery-controls">
          <div className="battery-deck">
            <div className="battery-holder" role="group" aria-label="دو جای باتری ماشین">
              {cells.map((installed, i) => <button key={i} type="button" aria-pressed={installed} onClick={() => setCells(old => old.map((v, n) => i === n ? !v : v))}>
                <span className="battery-slot" aria-hidden="true">{installed && <i><b>+</b></i>}</span>
                <span><strong>{i === 0 ? 'باتری اول' : 'باتری دوم'}</strong><small>{installed ? 'در جای خودش' : 'جای خالی'}</small></span>
              </button>)}
            </div>
            <div className="battery-actions">
              <button type="button" onClick={toggleSwitch} aria-pressed={closed}>
                <Power size={16} aria-hidden="true" />{arrived ? 'یک دور دیگر' : closed ? 'کلید را خاموش کن' : 'کلید را روشن کن'}
              </button>
              <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden="true" /> از اول</button>
            </div>
          </div>
          <div className="battery-pace">
            <label><input type="checkbox" checked={manual} onChange={e => setStepChoice(e.target.checked)} />حرکت قدم‌به‌قدم</label>
            {manual && <button type="button" aria-disabled={!powered} onClick={() => { if (powered) seek(elapsed + tripTime / 4); }}>
              <StepForward size={15} aria-hidden="true" />یک تکه از راه
            </button>}
          </div>
          <output aria-live="polite">{feedback}</output>
        </div>
        <BatteryCircuit cells={cells} closed={closed} elapsed={elapsed} powered={powered} />
      </div>
    </StoryGame>
  );
}
