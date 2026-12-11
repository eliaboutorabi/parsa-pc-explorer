import React, { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Flame, Pencil, Puzzle, RotateCcw } from 'lucide-react';
import CaseAirflowDiagram from './CaseAirflowDiagram';
import { PartPhoto } from '../PartPhotos';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './thermalLab.css';

const WORKLOADS = [
  { id: 'idle', label: 'میز کار', watts: 15 },
  { id: 'web', label: 'دیدن ویدیو', watts: 35 },
  { id: 'minecraft', label: 'ماینکرفت', watts: 65 },
  { id: 'heavy', label: 'بازی سنگین', watts: 95 },
];
const ROOM = 24;
const SLOW_AT = 92;
const POWER_REDUCTION = 0.11;
const SAMPLES = 33;
const SAMPLE_MS = 250;
const fa = n => n.toLocaleString('fa-IR');

function operatingTemperature(watts, speed, fans, paste, blocked = false) {
  // Two front fans draw through the intake. The rear exhaust and other case
  // openings still provide some ventilation when the front is covered.
  const ventilation = blocked ? 0.54 + Math.min(fans, 2) * 0.025 + (fans === 3 ? 0.14 : 0) : 0.72 + fans / 3 * 0.34;
  const cooling = (0.24 + speed / 100 * 0.85) * ventilation;
  const heatRise = watts * (0.45 / cooling + (paste ? 0 : 0.35));
  const normal = ROOM + heatRise;
  if (normal <= SLOW_AT) return normal;
  // Above the threshold the chip uses less power. Balance that reduced heat
  // against the same cooler, so limiting the clock also affects temperature.
  return (normal + heatRise * POWER_REDUCTION * SLOW_AT) / (1 + heatRise * POWER_REDUCTION);
}

function roomNoise(speed, fans) {
  // Sound intensities add. The room is still audible with all four fans off.
  const background = 10 ** 2.2;
  const cooler = 10 ** 4.3 * (speed / 100) ** 5;
  const caseNoise = fans * 10 ** 3.1;
  return Math.round(10 * Math.log10(background + cooler + caseNoise));
}

function rescueHint({ workloadId, blocked, paste, noise, fans, target, degrees }) {
  if (workloadId !== 'heavy') return 'آیا پردازنده موقع بازی هم خنک می‌ماند؟ دوباره «بازی سنگین» را انتخاب کن تا امتحان کنیم.';
  if (blocked) return fans ? 'جلوی فن‌ها پوشیده است. دریچه را روی شکل کیس بزن تا باز شود. ببین باد از کجا وارد می‌شود.'
    : 'جلوی فن‌ها پوشیده است. دریچه را روی شکل کیس بزن تا باز شود. فن‌ها هنوز ایستاده‌اند، پس اول فقط کمی هوا وارد می‌شود.';
  if (!paste) return 'بین پردازنده و پایه‌ی فلزی کمی هوا مانده است. خمیر را بگذار تا گرما راحت‌تر به پایه برسد.';
  if (noise > 42) return 'صدای فن‌ها از ۴۲ دسی‌بل بیشتر است. فن پردازنده را کمی آهسته‌تر کن و دوباره صداسنج را ببین.';
  if (Math.round(target) > 68) return fans < 3
    ? 'با این تنظیم، پردازنده موقع بازی خنک نمی‌ماند. یک فن کیس دیگر روشن کن و ببین دما به کدام سمت می‌رود.'
    : 'هر سه فن کیس روشن‌اند. این بار سرعت فنِ خودِ پردازنده را کمی بیشتر کن و دما و صدا را ببین.';
  if (degrees > 68) return 'تنظیمت مناسب است! چند لحظه به خط دما نگاه کن. پردازنده آرام‌آرام خنک می‌شود.';
  return 'بازی سنگین هنوز اجرا می‌شود. پردازنده خنک مانده و صداسنج هم ۴۲ دسی‌بل یا کمتر را نشان می‌دهد.';
}

const initialTemp = operatingTemperature(65, 55, 3, true);

function CoolerDiagram({ speed, paste, temp, running, step, onStep }) {
  const blades = useRef(null);
  useEffect(() => {
    const rotor = blades.current;
    function setRate() {
      // Change speed without moving the blades to a different point in their turn.
      rotor.getAnimations()[0]?.updatePlaybackRate(speed / 100);
    }
    setRate();
    rotor.addEventListener('animationstart', setRate);
    return () => rotor.removeEventListener('animationstart', setRate);
  }, [speed]);
  const parts = [
    { label: 'پردازنده', point: [275, 189], surface: [216, 181], photo: 'cpu',
      note: 'تراشه زیر کلاهک فلزی پردازنده کار می‌کند و گرم می‌شود. گرما از کلاهک بالا می‌رود و به خمیر می‌رسد.' },
    { label: 'خمیر', point: [251, 161], surface: [208, 170], photo: 'cooler-base',
      note: paste ? 'این خط نازکِ خاکستری خمیر است. شکاف‌های ریز بین دو سطح فلزی را پر می‌کند تا گرما به پایه برسد.'
        : 'خمیر برداشته شده است. نقطه‌های روشن، جاهای ریزی هستند که در آن‌ها هوا بین دو سطح گیر می‌کند. گرما سخت‌تر به پایه می‌رسد.' },
    { label: 'لوله‌ی مسی', point: [202, 145], surface: [191, 135], photo: 'heatsink',
      note: 'لوله‌ی مسی را از پایه به طرف بالا دنبال کن. گرما در طول لوله به پره‌های فلزی می‌رسد. در عکس، سرهای مسی از بالای پره‌ها پیداست.' },
    { label: 'پره‌های فلزی', point: [250, 123], surface: [222, 105], photo: 'cooler-fins',
      note: 'این تیغه‌های نازک دو روی بزرگ دارند. هوا از فاصله‌ی باریک بین دو پره می‌گذرد و از فلز گرما می‌گیرد.' },
    { label: 'فن و هوا', point: [81, 37], surface: [101, 55], photo: 'cooler-fan-side',
      note: speed ? 'فن کنار پره‌ها بسته شده است. پیکان آبی هوای ورودی و پیکان نارنجی هوای گرم‌تری را نشان می‌دهد که از طرف دیگر بیرون می‌آید.'
        : 'فن ایستاده و بادِ آن قطع شده است. پره‌ها هنوز کمی گرما به هوای اطراف می‌دهند.' },
  ];
  const selected = parts[step];
  const state = Math.round(temp) >= SLOW_AT ? 'hot' : 'normal';
  const arrowLength = 11 + speed * 0.23;
  const airflowDescription = speed ? 'فن هوا را از میان پره‌ها می‌گذراند.' : 'فن روی خنک‌کننده ایستاده است.';
  return (
    <figure className="thermal-figure">
      <div className="thermal-cutaway-stage">
        <svg aria-label={`برش خنک‌کننده. لوله‌های مسی از پردازنده تا پره‌های فلزی می‌روند. ${airflowDescription}`}
          role="img" viewBox="0 0 340 204" className="pw-thermal-svg" data-running={running} data-heat={state}>
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x="117" y={20 + i * 7} width="123" height="4" rx="1.7" fill="#8c9bad" />)}
          {[128, 157, 190, 220].map(x => (
            <path key={x} d={`M173 164 Q${x} 164 ${x} 146 V15`} fill="none" stroke="#c48356" strokeWidth="6.5" strokeLinecap="round" />
          ))}
          {[157, 190].map(x => <path key={x} d={`M${x - 3} 134l3 -4 3 4`} fill="none" stroke="#ffdf88" strokeWidth="2" />)}
          <rect x="86" y="25" width="31" height="95" rx="6" fill="#283248" stroke="#66758b" strokeWidth="2" />
          <g transform="translate(102 72) scale(.28 1)">
            <circle r="39" fill="#182133" stroke="#7b879b" strokeWidth="3" />
            <g ref={blades} className={speed ? 'thermal-rotor moving' : 'thermal-rotor'}>
              {[0, 72, 144, 216, 288].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0 -5 Q-16 -25 -10 -33 Q5 -38 14 -26 Q11 -12 4 -4Z" fill="#aec4d6" />)}
            </g>
            <circle r="6" fill="#e4eaf1" />
          </g>
          {speed > 0 && [42, 72, 102].map(y => (
            <g key={y} className="thermal-flow" style={{ '--period': (1.9 - speed * 0.012) + 's' }} opacity={0.53 + speed * 0.0047} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${76 - arrowLength} ${y}h${arrowLength}l-5 -4m5 4-5 4`} stroke="#408fb6" />
              <path d={`M248 ${y}h${arrowLength}l-5 -4m5 4-5 4`} stroke="#cf8450" />
            </g>
          ))}
          <rect data-thermal-surface="base" x="123" y="158" width="99" height="11" rx="1.5" fill="#b97146" />
          <rect data-thermal-surface="interface" data-paste={paste} x="127" y="169" width="91" height="3"
            fill={paste ? '#aebac4' : '#ae9c87'} />
          {!paste && <path data-air-pockets="" d="M132 171q2-3 5 0zm13 0q3-3 7 0zm17 0q2-2 5 0zm12 0q3-3 7 0zm18 0q3-3 7 0zm14 0q2-2 5 0z" fill="#f1eadb" />}
          <rect data-thermal-surface="lid" x="121" y="172" width="105" height="9" rx="1.5" fill="#a8b1bf" />
          <rect data-thermal-surface="processor" x="118" y="181" width="111" height="8" rx="1.5" className="thermal-chip" />
          {parts.map(({ label, point: [x, y], surface: [sx, sy] }, i) => (
            <g key={label} className="thermal-marker" data-active={i === step} aria-hidden="true">
              <path d={`M${x} ${y}L${sx} ${sy}`} /><circle cx={x} cy={y} r="8" />
              <text x={x} y={y + 3.5} textAnchor="middle">{fa(i + 1)}</text>
            </g>
          ))}
        </svg>
        {parts.map(({ label, point: [x, y] }, i) => <button key={label} type="button" tabIndex={-1}
          className="thermal-hit" style={{ left: `${x / 340 * 100}%`, top: `${y / 204 * 100}%` }}
          aria-label={label} aria-pressed={i === step} onClick={() => onStep(i)} />)}
      </div>
      <figcaption>
        <strong className="thermal-step-title">شماره‌ای روی شکل یا نامش را بزن</strong>
        <div className="thermal-key" role="group" aria-label="ایستگاه‌های راه گرما">
          {parts.map(({ label }, i) => <button key={label} type="button" onClick={() => onStep(i)} aria-pressed={i === step}>
            <b>{fa(i + 1)}</b>{label}
          </button>)}
        </div>
        <div className="thermal-part-reading">
          <p className="thermal-part-note" role="status">{selected.note}</p>
          <div className="thermal-part-photo"><PartPhoto key={selected.photo} id={selected.photo} /><span aria-hidden="true">عکس واقعی</span></div>
        </div>
      </figcaption>
    </figure>
  );
}

function TemperatureChart({ history, note, onNote }) {
  const current = Math.round(history[history.length - 1]);
  const difference = note === null ? 0 : current - note;
  const chartY = t => 82 - ((t - 20) / 82) * 71;
  const chartX = index => 31 + (SAMPLES - history.length + index) * 7.95;
  const points = history.map((t, i) => `${chartX(i)},${chartY(t)}`).join(' ');
  let comparison = 'بعد فقط یک چیز را تغییر بده و دما را مقایسه کن.';
  if (note !== null) {
    const change = difference > 0 ? 'گرم‌تر' : 'خنک‌تر';
    const reading = difference
      ? `حالا ${fa(Math.abs(difference))} درجه ${change} است.`
      : 'دماسنج همان عدد را نشان می‌دهد.';
    comparison = `یادداشت تو ${fa(note)} درجه بود. ${reading}`;
  }
  return (
    <section className="pw-temp-chart" aria-label="تغییر دما">
      <div className="pw-temp-chart-hdr"><strong>دما در ۸ ثانیه‌ی گذشته</strong><span>درجه</span></div>
      <div className="thermal-plot">
        <svg viewBox="0 0 300 91" className="pw-chart-svg" role="img" aria-label={`دماسنج اکنون ${fa(current)} درجه را نشان می‌دهد.`}>
          {[40, 68, SLOW_AT].map(t => (
            <g key={t} className={t === SLOW_AT ? 'thermal-limit' : 'thermal-gridline'}>
              <line x1="28" x2="289" y1={chartY(t)} y2={chartY(t)} />
              <text x="13" y={chartY(t) + 3} textAnchor="middle">{fa(t)}</text>
            </g>
          ))}
          <polyline fill="none" stroke="var(--color-primary)" strokeWidth="2.5" points={points} strokeLinejoin="round" />
          <circle cx={chartX(history.length - 1)} cy={chartY(history[history.length - 1])} r="3.3" fill="var(--color-primary)" />
        </svg>
        <div className="thermal-time"><span>۸ ثانیه پیش</span><span>حالا</span></div>
      </div>
      <div className="thermal-note">
        <button type="button" onClick={() => onNote(current)}><Pencil size={13} aria-hidden="true" />{note === null ? 'این دما را یادداشت کن' : 'یادداشت تازه'}</button>
        <span>{comparison}</span>
      </div>
    </section>
  );
}

const diagramTargets = { cooler: 'cooler-cutaway', case: 'case-airflow' };
const freshLab = {
  workloadId: 'minecraft', speed: 55, fans: 3, paste: true, blocked: false,
  view: 'cooler', step: 0, note: null, history: [initialTemp],
  challenge: 'idle', freeExperiment: null,
};

function validExperiment(value) {
  const integerIn = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  return value && WORKLOADS.some(w => w.id === value.workloadId)
    && integerIn(value.speed, 0, 100) && integerIn(value.fans, 0, 3)
    && typeof value.paste === 'boolean' && typeof value.blocked === 'boolean'
    && ['cooler', 'case'].includes(value.view) && integerIn(value.step, 0, 4)
    && (value.note === null || integerIn(value.note, ROOM, 120))
    && Array.isArray(value.history) && value.history.length > 0 && value.history.length <= SAMPLES
    && value.history.every(t => Number.isFinite(t) && t >= ROOM && t <= 120);
}

function validLab(value) {
  if (!validExperiment(value)) return false;
  if (value.challenge === 'idle') return value.freeExperiment === null;
  return ['active', 'won'].includes(value.challenge) && validExperiment(value.freeExperiment);
}

function linkedDiagram() {
  const url = new URL(window.location.href);
  const returnTo = window.history.state?.bookReturnTo;
  const target = Object.values(diagramTargets).includes(returnTo)
    ? returnTo : url.hash.slice(1) || url.searchParams.get('section');
  return Object.keys(diagramTargets).find(view => diagramTargets[view] === target);
}

export default function ThermalPhysicsLab({ missionSolved = false, onMissionComplete }) {
  const [lab, setLab] = useTabCheckpoint('parsa.thermal-experiment.v1', freshLab, validLab);
  const { workloadId, speed, fans, paste, blocked, view, step, challenge, note, history } = lab;
  const panel = useRef(null);
  const challengeButton = useRef(null);
  const [inView, setInView] = useState(false);
  const speedId = useId();
  const fansId = useId();
  const workload = WORKLOADS.find(w => w.id === workloadId);
  const target = operatingTemperature(workload.watts, speed, fans, paste, blocked);
  const clock = useRef({ at: performance.now(), target });
  const temp = history[history.length - 1];
  const degrees = Math.round(temp);
  const noise = roomNoise(speed, fans);
  const throttle = Math.max(0, temp - SLOW_AT) * POWER_REDUCTION;
  const power = Math.round(workload.watts * (1 - Math.min(0.85, throttle)));
  const coolEnough = degrees <= 68 && Math.round(target) <= 68;
  const running = challenge === 'active';
  const ChallengeIcon = challenge === 'idle' ? Flame : RotateCcw;
  const goals = [
    [workloadId === 'heavy', 'بازی سنگین'],
    [paste, 'خمیر حرارتی'],
    [!blocked, 'دریچه‌ی باز'],
    [coolEnough, 'دمای پایدار تا ۶۸ درجه'],
    [noise <= 42, 'صدا تا ۴۲ دسی‌بل'],
  ];
  const allGoalsMet = goals.every(([met]) => met);
  // Award the transition into a win. Reloading a winning frame can restore its display.
  const previousGoalsMet = useRef(allGoalsMet);

  useEffect(() => {
    if (!window.IntersectionObserver) { setInView(true); return; }
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let timer;
    function sample() {
      const ticks = Math.floor((performance.now() - clock.current.at) / SAMPLE_MS);
      if (!ticks) return;
      const equilibrium = clock.current.target;
      clock.current.at += ticks * SAMPLE_MS;
      setLab(current => {
        const samples = current.history;
        const last = samples[samples.length - 1];
        // Recover the visible eight seconds in at most 33 steps, even after
        // looking at a photograph or leaving the tab for much longer.
        const next = samples.slice(Math.max(0, samples.length + ticks - SAMPLES));
        for (let i = Math.max(1, ticks - SAMPLES + 1); i <= ticks; i++) {
          next.push(equilibrium + (last - equilibrium) * 0.82 ** i);
        }
        return { ...current, history: next };
      });
    }
    function sync() {
      window.clearInterval(timer);
      if (!inView || document.hidden) return;
      sample();
      timer = window.setInterval(sample, SAMPLE_MS);
    }
    sample();
    clock.current.target = target;
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [inView, target, setLab]);

  useEffect(() => {
    if (running && allGoalsMet) {
      setLab(current => ({ ...current, challenge: 'won' }));
      if (!previousGoalsMet.current && !missionSolved) onMissionComplete?.('mission-thermal-rescue');
    }
    previousGoalsMet.current = allGoalsMet;
  }, [running, allGoalsMet, missionSolved, onMissionComplete, setLab]);

  useEffect(() => {
    function followLink() {
      const next = linkedDiagram() || window.history.state?.coolingDiagram;
      if (Object.hasOwn(diagramTargets, next)) setLab(current => current.view === next ? current : { ...current, view: next });
    }
    followLink();
    window.addEventListener('popstate', followLink);
    window.addEventListener('hashchange', followLink);
    return () => {
      window.removeEventListener('popstate', followLink);
      window.removeEventListener('hashchange', followLink);
    };
  }, [setLab]);

  function showDiagram(next, fromButton = false) {
    setLab(current => current.view === next ? current : { ...current, view: next });
    if (!fromButton && !linkedDiagram()) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = diagramTargets[next];
    if (url.href === window.location.href) return;
    if (fromButton) {
      const state = { ...window.history.state, coolingDiagram: view };
      if (!window.location.hash && !new URLSearchParams(window.location.search).get('section')) {
        state.bookReturnTo = diagramTargets[view];
      }
      window.history.replaceState(state, '');
      window.history.pushState(null, '', url);
    } else {
      // Sliders reveal the diagram they control without adding a history entry for each edit.
      window.history.replaceState(null, '', url);
    }
  }

  function editSetting(key, value, nextView, nextStep) {
    setLab(current => ({
      ...current, [key]: value, step: nextStep ?? current.step,
      challenge: current.challenge === 'won' ? 'active' : current.challenge,
    }));
    if (nextView) showDiagram(nextView);
  }

  function startChallenge() {
    setLab(current => {
      const { challenge: previous, freeExperiment, ...experiment } = current;
      return {
        workloadId: 'heavy', speed: 12, fans: 0, paste: false, blocked: true,
        view: 'case', step: 0, history: [99], note: null, challenge: 'active',
        freeExperiment: previous === 'idle' ? experiment : freeExperiment,
      };
    });
    showDiagram('case');
    clock.current.at = performance.now();
  }

  function resumeExperiment() {
    const saved = lab.freeExperiment;
    if (!saved) return;
    setLab({ ...saved, challenge: 'idle', freeExperiment: null });
    showDiagram(saved.view);
    clock.current.at = performance.now();
    challengeButton.current?.focus({ preventScroll: true });
  }

  return (
    <div id="cooling-lab" ref={panel} className="pw-lab thermal-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker"><Flame size={14} aria-hidden="true" />آزمایش خنک‌کردن</span>
          <h4 className="pw-lab-title">باد بیشتر چه اثری روی دما دارد؟</h4>
        </div>
      </div>
      <div className="pw-lab-body">
        <div className={`pw-mission-box ${challenge === 'won' ? 'is-solved' : ''}`} id="mission-thermal-rescue">
          <div className="pw-mission-head">
            {challenge === 'won' ? <CheckCircle2 size={18} aria-hidden="true" /> : <Puzzle size={18} aria-hidden="true" />}
            <strong>{challenge === 'won' ? 'چالش خنک‌کردن حل شد!' : running ? 'چالش ۹۹ درجه شروع شد' : 'چالش خنک‌کردن بازی'}</strong>
          </div>
          <p>{challenge === 'won' ? 'توانستی موقع بازی سنگین، پردازنده را خنک و فن‌ها را کم‌صدا نگه داری.' :
            running ? 'بازی سنگین را روشن نگه دار. با تنظیم راه هوا، خمیر و فن‌ها کاری کن که دما از ۶۸ درجه و صدا از ۴۲ دسی‌بل بالاتر نرود.' :
            missionSolved ? 'این چالش را قبلاً حل کرده‌ای. دوباره هم می‌توانی از ۹۹ درجه شروع کنی.' :
            'پردازنده وسط بازی سنگین به ۹۹ درجه رسیده است. چطور خنکش می‌کنی که فن‌ها هم خیلی صدا نکنند؟'}</p>
          {(running || challenge === 'won') && <div className="thermal-goals" aria-label="هدف‌های چالش">
            {goals.map(([met, title]) =>
              <span key={title} data-met={met}><span className="sr-only">{met ? 'رسیدی به ' : 'هنوز نرسیدی به '}</span>{title}</span>)}
          </div>}
          <div className="thermal-actions">
            <button ref={challengeButton} type="button" className="pw-challenge-trigger-btn" onClick={startChallenge}>
              <ChallengeIcon size={15} aria-hidden="true" />
              {running ? 'چالش را از اول شروع کن' : challenge === 'won' ? 'چالش را دوباره بازی کن' : 'شروع چالش ۹۹ درجه'}
            </button>
            {challenge !== 'idle' && <button type="button" className="thermal-free" onClick={resumeExperiment}>برگشت به آزمایش خودم</button>}
          </div>
          <small>عددها برای این مدل حساب می‌شوند. دمای اتاق ۲۴ درجه است و خط قرمزِ مدل روی ۹۲ درجه است.</small>
        </div>
        <div className="pw-thermal-layout">
          <div className="pw-thermal-visual">
            <div className="thermal-views" role="group" aria-label="انتخاب شکل">
              <button type="button" id={diagramTargets.cooler} data-book-title="راه گرما در خنک‌کننده"
                data-book-terms="برش خمیر لوله مسی پره‌های فلزی heatsink heat flow cooler cutaway"
                aria-pressed={view === 'cooler'} onFocus={() => { if (linkedDiagram() === 'cooler') showDiagram('cooler'); }}
                onClick={() => showDiagram('cooler', true)}>راه گرما در خنک‌کننده</button>
              <button type="button" id={diagramTargets.case} data-book-title="راه هوا در کیس"
                data-book-terms="فن جلو عقب دریچه باز بسته باد ورودی خروجی airflow intake exhaust"
                aria-pressed={view === 'case'} onFocus={() => { if (linkedDiagram() === 'case') showDiagram('case'); }}
                onClick={() => showDiagram('case', true)}>راه هوا در کیس</button>
            </div>
            {view === 'cooler'
              ? <CoolerDiagram speed={speed} paste={paste} temp={temp} running={inView} step={step} onStep={step => setLab(current => ({ ...current, step }))} />
              : <CaseAirflowDiagram fans={fans} blocked={blocked} running={inView}
                onToggleIntake={() => editSetting('blocked', !blocked, 'case')} />}

            <div className="pw-thermal-telemetry">
              <div className={`pw-tele-card ${degrees >= SLOW_AT ? 'is-danger' : ''}`}><span>دمای پردازنده</span><strong>{fa(degrees)} درجه</strong></div>
              <div className="pw-tele-card"><span>توانِ همین لحظه</span><strong>{fa(power)} وات</strong></div>
              <div className="pw-tele-card"><span>صدای اتاق و فن‌ها</span><strong>{fa(noise)} دسی‌بل</strong></div>
            </div>
            <p className="thermal-reading" data-hot={degrees >= SLOW_AT}>
              {power < workload.watts ? `پردازنده از خط قرمز گذشته است. این کار تا ${fa(workload.watts)} وات توان می‌خواهد، ولی پردازنده حالا با ${fa(power)} وات کار می‌کند تا گرمای کمتری بسازد.` :
                degrees >= SLOW_AT ? 'دماسنج نزدیک خط قرمز است. توان هنوز همان است. اگر پردازنده گرم‌تر شود، توانش را کم می‌کند.' :
                speed === 0 ? 'فن روی خنک‌کننده ایستاده است. فلز هنوز کمی از گرما را به هوای اطراف می‌دهد.' :
                'بازی سنگین‌تر توان بیشتری می‌خواهد. دماسنج با کمی فاصله به تغییر باد یا کارِ پردازنده پاسخ می‌دهد.'}
            </p>
          </div>
          <div className="pw-thermal-controls">
            <div className="pw-control-block" role="group" aria-label="کار کامپیوتر">
              <strong className="pw-control-label">کار کامپیوتر</strong>
              <div className="pw-workload-grid">
                {WORKLOADS.map(w => (
                  <button key={w.id} type="button" className={`pw-pill-btn ${workloadId === w.id ? 'is-active' : ''}`}
                    aria-pressed={workloadId === w.id} onClick={() => editSetting('workloadId', w.id)}>
                    <span>{w.label}</span><small>تا {fa(w.watts)} وات</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="pw-control-block">
              <div className="pw-slider-head"><label htmlFor={speedId}>سرعت فن پردازنده</label><strong>{fa(speed)}٪</strong></div>
              <input id={speedId} type="range" min="0" max="100" value={speed} aria-valuetext={fa(speed) + ' درصد'} onChange={e => editSetting('speed', e.target.valueAsNumber, 'cooler', 4)} className="pw-range" />
            </div>
            <div className="pw-control-block">
              <div className="pw-slider-head"><label htmlFor={fansId}>تعداد فن‌های روشن کیس</label><strong>{fa(fans)} از ۳</strong></div>
              <input id={fansId} type="range" min="0" max="3" value={fans} aria-valuetext={fa(fans) + ' فن روشن'} onChange={e => editSetting('fans', e.target.valueAsNumber, 'case')} className="pw-range" />
            </div>
            <button type="button" className="pw-toggle-row thermal-intake" data-intake-control="" aria-label="بستن راه هوای جلوی کیس"
              aria-pressed={blocked} onClick={() => editSetting('blocked', !blocked, 'case')}>
              <span>دریچه‌ی هوای جلوی کیس</span><strong>{blocked ? 'بسته است' : 'باز است'}</strong>
            </button>
            <button type="button" className={`pw-toggle-row ${paste ? 'is-on' : 'is-off'}`} aria-pressed={paste} onClick={() => editSetting('paste', !paste, 'cooler', 1)}>
              <span>خمیر بین پردازنده و خنک‌کننده</span><strong>{paste ? 'هست' : 'نیست'}</strong>
            </button>
            {challenge !== 'idle' && <aside className="thermal-hint" data-solved={challenge === 'won'}>
              <strong>{running ? 'سرنخ چالش' : 'چالش را حل کردی!'}</strong>
              <p role="status">{rescueHint({ workloadId, blocked, paste, noise, fans, target, degrees })}</p>
            </aside>}
            <TemperatureChart history={history} note={note} onNote={note => setLab(current => ({ ...current, note }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
