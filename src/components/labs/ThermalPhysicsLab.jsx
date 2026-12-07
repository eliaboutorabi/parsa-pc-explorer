import React, { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Flame, Pencil, Puzzle, RotateCcw } from 'lucide-react';
import CaseAirflowDiagram from './CaseAirflowDiagram';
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
  const parts = [
    ['پردازنده', 228, 185, 'بازی که اجرا می‌شود، این تراشه کار می‌کند و گرم می‌شود. گرما از روی آن به سمت پایه‌ی خنک‌کننده می‌رود.'],
    ['خمیر', 219, 171, paste ? 'این لایه‌ی نازکِ خاکستری، شکاف‌های ریز میان دو سطح فلزی را پر می‌کند. گرما آسان‌تر به پایه می‌رسد.' :
      'جای خمیر با خط‌چین پیداست. روی دو سطح شکاف‌های ریزِ هوا می‌ماند و گرما سخت‌تر به پایه می‌رسد.'],
    ['لوله‌ی مسی', 207, 145, 'از پایه‌ی مسی بالا بیا. لوله‌ها گرما را از پایین خنک‌کننده به پره‌های فلزی می‌رسانند.'],
    ['پره‌های فلزی', 236, 112, 'این تیغه‌های نازک دو روی بزرگ دارند. هوایی که از کنارشان می‌گذرد، از فلز گرما می‌گیرد.'],
    ['فن و هوا', 80, 37, speed ? 'فن، هوای تازه را از میان پره‌ها می‌راند. پیکان آبی هوای ورودی است. پیکان نارنجی هوای گرم‌تری است که بیرون می‌آید.' :
      'فن ایستاده و جریان بادِ آن قطع شده است. پره‌ها هنوز کمی گرما به هوای اطراف می‌دهند.'],
  ];
  const state = Math.round(temp) >= SLOW_AT ? 'hot' : 'normal';
  const arrowLength = 11 + speed * 0.23;
  const airflowDescription = speed ? 'فن هوا را از میان پره‌ها می‌گذراند.' : 'فن روی خنک‌کننده ایستاده است.';
  return (
    <figure className="thermal-figure">
      <svg aria-label={`برش خنک‌کننده. لوله‌های مسی از پردازنده تا پره‌های فلزی می‌روند. ${airflowDescription}`}
        role="img" viewBox="0 0 340 204" className="pw-thermal-svg" data-running={running} data-heat={state}>
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x="117" y={20 + i * 7} width="123" height="4" rx="1.7" fill="#8c9bad" />)}
        {[128, 157, 190, 220].map(x => (
          <path key={x} d={`M173 169 Q${x} 169 ${x} 146 V15`} fill="none" stroke="#c48356" strokeWidth="6.5" strokeLinecap="round" />
        ))}
        {[157, 190].map(x => <path key={x} d={`M${x - 3} 134l3 -4 3 4`} fill="none" stroke="#ffdf88" strokeWidth="2" />)}
        <rect x="62" y="25" width="39" height="95" rx="6" fill="#283248" stroke="#66758b" strokeWidth="2" />
        <g transform="translate(81 72) scale(.28 1)">
          <circle r="39" fill="#182133" stroke="#7b879b" strokeWidth="3" />
          <g className={speed ? 'thermal-rotor moving' : 'thermal-rotor'} style={{ '--period': (0.2 + (100 - speed) / 55) + 's' }}>
            {[0, 72, 144, 216, 288].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0 -5 Q-16 -25 -10 -33 Q5 -38 14 -26 Q11 -12 4 -4Z" fill="#aec4d6" />)}
          </g>
          <circle r="6" fill="#e4eaf1" />
        </g>
        {speed > 0 && [42, 72, 102].map(y => (
          <g key={y} className="thermal-flow" style={{ '--period': (1.9 - speed * 0.012) + 's' }} opacity={0.53 + speed * 0.0047} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M${52 - arrowLength} ${y}h${arrowLength}l-5 -4m5 4-5 4`} stroke="#408fb6" />
            <path d={`M248 ${y}h${arrowLength}l-5 -4m5 4-5 4`} stroke="#cf8450" />
          </g>
        ))}
        <rect x="123" y="157" width="99" height="10" rx="3" fill="#b97146" />
        <rect x="127" y="169" width="91" height="5" rx="2" fill={paste ? '#a7b5c3' : 'none'} stroke={paste ? 'none' : '#cb6863'} strokeDasharray="3 2" />
        <rect x="118" y="177" width="110" height="14" rx="3" className="thermal-chip" />
        {parts.map(([label, x, y], i) => (
          <g key={label} className="thermal-marker" data-active={i === step} aria-hidden="true">
            <circle cx={x} cy={y} r="8" /><text x={x} y={y + 3.5} textAnchor="middle">{fa(i + 1)}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        <strong className="thermal-step-title">گرما را از شماره‌ی ۱ دنبال کن</strong>
        <div className="thermal-key" role="group" aria-label="ایستگاه‌های راه گرما">
          {parts.map(([label], i) => <button key={label} type="button" onClick={() => onStep(i)} aria-pressed={i === step}>
            <b>{fa(i + 1)}</b>{label}
          </button>)}
        </div>
        <p className="thermal-part-note" role="status">{parts[step][3]}</p>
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

export default function ThermalPhysicsLab({ missionSolved = false, onMissionComplete }) {
  const [workloadId, setWorkloadId] = useState('minecraft');
  const [speed, setSpeed] = useState(55);
  const [fans, setFans] = useState(3);
  const [paste, setPaste] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [view, setView] = useState('cooler');
  const [step, setStep] = useState(0);
  const [challenge, setChallenge] = useState('idle');
  const [note, setNote] = useState(null);
  const [history, setHistory] = useState([initialTemp]);
  const clock = useRef({ at: performance.now(), target: initialTemp });
  const panel = useRef(null);
  const freeExperiment = useRef(null);
  const challengeButton = useRef(null);
  const [inView, setInView] = useState(false);
  const speedId = useId();
  const fansId = useId();
  const workload = WORKLOADS.find(w => w.id === workloadId);
  const target = operatingTemperature(workload.watts, speed, fans, paste, blocked);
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
      setHistory(samples => {
        const last = samples[samples.length - 1];
        // Recover the visible eight seconds in at most 33 steps, even after
        // looking at a photograph or leaving the tab for much longer.
        const next = samples.slice(Math.max(0, samples.length + ticks - SAMPLES));
        for (let i = Math.max(1, ticks - SAMPLES + 1); i <= ticks; i++) {
          next.push(equilibrium + (last - equilibrium) * 0.82 ** i);
        }
        return next;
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
  }, [inView, target]);

  useEffect(() => {
    if (running && workloadId === 'heavy' && paste && !blocked && coolEnough && noise <= 42) {
      setChallenge('won');
      if (!missionSolved) onMissionComplete?.('mission-thermal-rescue');
    }
  }, [running, workloadId, paste, blocked, coolEnough, noise, missionSolved, onMissionComplete]);

  function editSetting(update, value, nextView, nextStep) {
    if (challenge === 'won') setChallenge('active');
    update(value);
    if (nextView) setView(nextView);
    if (nextStep !== undefined) setStep(nextStep);
  }

  function startChallenge() {
    if (challenge === 'idle') freeExperiment.current = { workloadId, speed, fans, paste, blocked, view, step, history, note };
    setChallenge('active');
    setWorkloadId('heavy');
    setSpeed(12);
    setFans(0);
    setPaste(false);
    setBlocked(true);
    setView('case');
    setStep(0);
    clock.current.at = performance.now();
    setHistory([99]);
    setNote(null);
  }

  function resumeExperiment() {
    const saved = freeExperiment.current;
    if (!saved) return;
    setChallenge('idle');
    setWorkloadId(saved.workloadId);
    setSpeed(saved.speed);
    setFans(saved.fans);
    setPaste(saved.paste);
    setBlocked(saved.blocked);
    setView(saved.view);
    setStep(saved.step);
    clock.current.at = performance.now();
    setHistory(saved.history);
    setNote(saved.note);
    freeExperiment.current = null;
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
              <button type="button" aria-pressed={view === 'cooler'} onClick={() => setView('cooler')}>راه گرما در خنک‌کننده</button>
              <button type="button" aria-pressed={view === 'case'} onClick={() => setView('case')}>راه هوا در کیس</button>
            </div>
            {view === 'cooler'
              ? <CoolerDiagram speed={speed} paste={paste} temp={temp} running={inView} step={step} onStep={setStep} />
              : <CaseAirflowDiagram fans={fans} blocked={blocked} running={inView}
                onToggleIntake={() => editSetting(setBlocked, !blocked, 'case')} />}

            <div className="pw-thermal-telemetry">
              <div className={`pw-tele-card ${degrees >= SLOW_AT ? 'is-danger' : ''}`}><span>دمای پردازنده</span><strong>{fa(degrees)} درجه</strong></div>
              <div className="pw-tele-card"><span>توانِ همین لحظه</span><strong>{fa(power)} وات</strong></div>
              <div className="pw-tele-card"><span>صدای اتاق و فن‌ها</span><strong>{fa(noise)} دسی‌بل</strong></div>
            </div>
            <p className="thermal-reading" data-hot={degrees >= SLOW_AT}>
              {degrees >= SLOW_AT ? 'دما به خط قرمز رسیده. در این مدل پردازنده کارش را آهسته می‌کند تا گرمای کمتری بسازد.' :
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
                    aria-pressed={workloadId === w.id} onClick={() => editSetting(setWorkloadId, w.id)}>
                    <span>{w.label}</span><small>تا {fa(w.watts)} وات</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="pw-control-block">
              <div className="pw-slider-head"><label htmlFor={speedId}>سرعت فن پردازنده</label><strong>{fa(speed)}٪</strong></div>
              <input id={speedId} type="range" min="0" max="100" value={speed} aria-valuetext={fa(speed) + ' درصد'} onChange={e => editSetting(setSpeed, e.target.valueAsNumber, 'cooler', 4)} className="pw-range" />
            </div>
            <div className="pw-control-block">
              <div className="pw-slider-head"><label htmlFor={fansId}>تعداد فن‌های روشن کیس</label><strong>{fa(fans)} از ۳</strong></div>
              <input id={fansId} type="range" min="0" max="3" value={fans} aria-valuetext={fa(fans) + ' فن روشن'} onChange={e => editSetting(setFans, e.target.valueAsNumber, 'case')} className="pw-range" />
            </div>
            <button type="button" className="pw-toggle-row thermal-intake" data-intake-control="" aria-label="بستن راه هوای جلوی کیس"
              aria-pressed={blocked} onClick={() => editSetting(setBlocked, !blocked, 'case')}>
              <span>دریچه‌ی هوای جلوی کیس</span><strong>{blocked ? 'بسته است' : 'باز است'}</strong>
            </button>
            <button type="button" className={`pw-toggle-row ${paste ? 'is-on' : 'is-off'}`} aria-pressed={paste} onClick={() => editSetting(setPaste, !paste, 'cooler', 1)}>
              <span>خمیر بین پردازنده و خنک‌کننده</span><strong>{paste ? 'هست' : 'نیست'}</strong>
            </button>
            {challenge !== 'idle' && <aside className="thermal-hint" data-solved={challenge === 'won'}>
              <strong>{running ? 'سرنخ چالش' : 'چالش را حل کردی!'}</strong>
              <p role="status">{rescueHint({ workloadId, blocked, paste, noise, fans, target, degrees })}</p>
            </aside>}
            <TemperatureChart history={history} note={note} onNote={setNote} />
          </div>
        </div>
      </div>
    </div>
  );
}
