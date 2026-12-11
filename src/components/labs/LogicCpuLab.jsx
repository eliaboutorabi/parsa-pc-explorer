import React, { useState, useEffect, useRef } from 'react';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './learningLabs.css';
import './cpuLesson.css';
import './logicTable.css';
import {
  GitFork,
  ArrowLeft,
  ChevronRight,
  MemoryStick,
  Monitor,
  Star,
  PlusCircle,
  Cpu,
  Play,
  Pause,
  ChevronLeft,
  RotateCcw,
  CheckCircle2,
  CircleX,
  DoorClosed,
  DoorOpen,
  Puzzle,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';

const GATES = {
  AND: {
    id: 'AND',
    name: 'هر دو · AND',
    rule: 'خروجی فقط وقتی ۱ می‌شود که هم کلید A و هم کلید B روشن باشند!',
    fn: (a, b) => (a && b ? 1 : 0),
  },
  OR: {
    id: 'OR',
    name: 'یکی یا هر دو · OR',
    rule: 'کافی است حداقل یکی از دو کلید A یا B روشن باشد تا خروجی ۱ شود.',
    fn: (a, b) => (a || b ? 1 : 0),
  },
  XOR: {
    id: 'XOR',
    name: 'فقط یکی · XOR',
    rule: 'خروجی وقتی ۱ است که دو ورودی با هم فرق داشته باشند (یکی ۰ و یکی ۱).',
    fn: (a, b) => (a !== b ? 1 : 0),
  },
  NOT: {
    id: 'NOT',
    name: 'برعکس · NOT',
    rule: 'اگر ورودی ۰ باشد، خروجی ۱ می‌شود. اگر ورودی ۱ باشد، خروجی ۰ می‌شود. دایرهٔ کوچک روی نوک مثلث، نشانهٔ برعکس شدن است.',
    fn: (a) => (a ? 0 : 1),
  },
};

function GateSymbol({ gate, x, y, width, height, on }) {
  const outline = gate === 'AND' ? 'M3 4H57C81 4 97 18 97 38S81 72 57 72H3Z'
    : gate === 'NOT' ? 'M3 4 79 38 3 72Z'
    : 'M5 4Q36 38 5 72Q61 76 97 38Q62 0 5 4Z';
  const chip = `pw-gate-chip ${on ? 'is-lit' : ''}`;
  return (
    <svg x={x} y={y} width={width} height={height} viewBox="0 0 100 76" preserveAspectRatio="none" aria-hidden="true">
      {gate === 'XOR' && <path d="M0 4Q31 38 0 72" className={`logic-xor-arc ${on ? 'is-lit' : ''}`} />}
      <path d={outline} className={chip} />
      <text x={gate === 'NOT' ? 29 : 46} y="44" textAnchor="middle" className="pw-gate-label">{gate}</text>
      {gate === 'NOT' && <circle cx="88" cy="38" r="8" className={chip} />}
    </svg>
  );
}

const fa = n => n.toLocaleString('fa');
const FIRST_ALARM = { gateId: 'OR', inputs: [1, 0], trials: { OR: ['10'] } };

function validCircuit(saved) {
  if (!Object.hasOwn(GATES, saved?.gateId) || !Array.isArray(saved.inputs) || saved.inputs.length !== 2) return false;
  if (!saved.inputs.every(bit => bit === 0 || bit === 1) || !saved.trials || typeof saved.trials !== 'object' || Array.isArray(saved.trials)) return false;
  return Object.entries(saved.trials).every(([gate, rows]) =>
    ['AND', 'OR', 'XOR'].includes(gate) && Array.isArray(rows) && rows.length <= 4 &&
    rows.every(row => typeof row === 'string' && /^[01]{2}$/.test(row)) && new Set(rows).size === rows.length);
}

function alarmObservation(gateId, a, b, output) {
  if (gateId === 'NOT') return 'این دروازه فقط یک ورودی دارد. می‌فهمد در باز است یا بسته، اما سیمی برای دزدگیر ندارد.';
  const situation = (a ? 'در باز است' : 'در بسته است') + (b ? ' و دزدگیر آماده است.' : ' و دزدگیر خاموش است.');
  if (a && b) return situation + (output ? ' چراغ به‌موقع روشن شد.' : ' چراغ باید روشن می‌شد، ولی خاموش ماند!');
  return situation + (output ? ' چراغ بی‌جا روشن شد!' : ' درست است که چراغ خاموش ماند.');
}

const CPU_PROGRAM = [
  { op: 'LOAD', operand: 5, label: 'شروع با ۵', meaning: 'با پنج ستاره شروع کن.' },
  { op: 'ADD', operand: 4, label: '۴ تا بیشتر', meaning: 'چهار ستاره به امتیاز اضافه کن.' },
  { op: 'MUL', operand: 2, label: 'دو برابر', meaning: 'امتیاز را دو برابر کن.' },
  { op: 'SHOW', label: 'نمایش امتیاز', meaning: 'امتیاز را روی نمایشگر نشان بده.' },
];

function command(instruction) {
  return [instruction.op, instruction.operand].filter(value => value !== undefined).join(' ');
}

// Each snapshot shows the instruction and values after one completed action.
const CPU_FRAMES = [{ pc: null, phase: null, score: 0, output: null,
  message: 'دستورها در حافظه آماده‌اند. «قدم بعدی» را بزن تا اولین دستور وارد پردازنده شود.' }];
for (const [pc, instruction] of CPU_PROGRAM.entries()) {
  const previous = CPU_FRAMES[CPU_FRAMES.length - 1];
  const loaded = { pc, score: previous.score, output: previous.output };
  CPU_FRAMES.push({ ...loaded, phase: 0, message: `دستور ردیف ${fa(pc + 1)} از حافظه به پردازنده رسید. امتیاز هنوز ${fa(loaded.score)} است.` });
  CPU_FRAMES.push({ ...loaded, phase: 1, message: 'پردازنده فهمید باید چه کند. «' + instruction.meaning + '»' });
  let score = loaded.score, output = loaded.output;
  let message;
  if (instruction.op === 'LOAD') {
    score = instruction.operand;
    message = `پردازنده ${fa(score)} را در خانه‌ی امتیاز گذاشت.`;
  } else if (instruction.op === 'ADD') {
    score += instruction.operand;
    message = `${fa(loaded.score)} ستاره داشتی. ${fa(instruction.operand)} ستاره‌ی توخالی به آن‌ها اضافه شد. حالا ${fa(score)} ستاره داری.`;
  } else if (instruction.op === 'MUL') {
    score *= instruction.operand;
    message = `ستاره‌های توخالی دسته‌ی تازه‌اند. حالا ${fa(instruction.operand)} دسته‌ی ${fa(loaded.score)}تایی داری، یعنی ${fa(score)} ستاره.`;
  } else {
    output = score;
    message = `تمام شد! پردازنده امتیاز ${fa(score)} را برای نمایش فرستاد.`;
  }
  CPU_FRAMES.push({ pc, phase: 2, score, output, message });
}

const LAST_TICK = CPU_FRAMES.length - 1;
const PLAY_RATES = [.5, 1, 2, 3, 4, 5, 6, 7, 8];

const ACTIVITY_TITLES = {
  gates: 'دو کلید را امتحان کن. چراغ کی روشن می‌شود؟',
  adder: 'این دو کلید روی هم چه عددی می‌سازند؟',
  cpu: 'امتیاز پارسا را قدم به قدم حساب کن.',
};

const ACTIVITIES = [
  { mode: 'gates', label: 'کلید و چراغ', Icon: GitFork },
  { mode: 'adder', label: 'جمع دو بیت', Icon: PlusCircle },
  { mode: 'cpu', label: 'قدم‌های پردازنده', Icon: Cpu },
];

// The logic and processor chapters each contain their own copy of this workshop.
function tabAnchor(workshop, mode) {
  if (workshop === 'cpu' && mode === 'cpu') return 'cpu-instructions';
  return (workshop === 'gates' ? 'logic' : workshop) + '-' + mode;
}

function addressTarget() {
  const url = new URL(window.location.href);
  return window.history.state?.bookReturnTo || url.hash.slice(1) || url.searchParams.get('section') || url.searchParams.get('focus');
}

function linkedMode(workshop, target) {
  if (workshop === 'gates' && (target === 'part-2' || target === 'mission-logic-alarm')) return 'gates';
  if (workshop === 'cpu' && target === 'part-4') return 'cpu';
  return ACTIVITIES.find(item => tabAnchor(workshop, item.mode) === target)?.mode;
}

const PHASES = [
  { id: 'fetch', label: '۱. گرفتن دستور' },
  { id: 'decode', label: '۲. فهمیدن دستور' },
  { id: 'execute', label: '۳. انجام دادن' },
];

export default function LogicCpuLab({
  initialMode = 'gates', // 'gates' | 'adder' | 'cpu'
  missionSolved = false,
  onMissionComplete,
}) {
  const [mode, setMode] = useState(() => linkedMode(initialMode, addressTarget()) || initialMode);
  const [circuit, setCircuit] = useTabCheckpoint('parsa.alarm.' + initialMode, FIRST_ALARM, validCircuit, { saveOnChange: true });
  const { gateId, inputs: gateInputs, trials: alarmTrials } = circuit;
  const [addends, setAddends] = useState([0, 0]);
  const [inA, inB] = mode === 'adder' ? addends : gateInputs;
  const testInputs = gateId === 'NOT' ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];

  function showCircuit(nextGate, inputs) {
    const bits = inputs.join('');
    const tried = alarmTrials[nextGate] ?? [];
    const trials = nextGate === 'NOT' || tried.includes(bits) ? alarmTrials :
      { ...alarmTrials, [nextGate]: [...tried, bits] };
    setCircuit({ gateId: nextGate, inputs, trials });
    if (nextGate === 'AND' && trials.AND.length === 4 && !missionSolved) onMissionComplete?.('mission-logic-alarm');
  }

  function flipInput(index) {
    const flipped = index === 0 ? [1 - inA, inB] : [inA, 1 - inB];
    if (mode === 'adder') setAddends(flipped);
    else showCircuit(gateId, flipped);
  }

  const shownTrials = alarmTrials[gateId] ?? [];
  const firstTrialGate = useRef(null);

  const cpuPanel = useRef(null);
  const [clock, setClock] = useState({ tick: 0, running: false });
  const [rateIndex, setRateIndex] = useState(0);
  const frame = CPU_FRAMES[clock.tick];
  const scoreBeforeStep = CPU_FRAMES[Math.max(0, clock.tick - 1)].score;
  const instruction = CPU_PROGRAM[frame.pc];
  const autoRun = clock.running;
  const finished = clock.tick === LAST_TICK;
  const rate = PLAY_RATES[rateIndex];
  const rateLabel = rate < 1 ? 'هر ۲ ثانیه یک قدم' : fa(rate) + ' قدم در ثانیه';

  const gate = GATES[gateId];
  const gateOut = gate.fn(inA, inB);
  const Door = inA ? DoorOpen : DoorClosed;
  const Shield = inB ? ShieldCheck : ShieldOff;

  // Half-Adder outputs
  const sumBit = inA !== inB ? 1 : 0; // XOR
  const carryBit = inA && inB ? 1 : 0; // AND
  const adderDecimal = carryBit * 2 + sumBit;

  function restartAlarm() {
    setCircuit(FIRST_ALARM);
    firstTrialGate.current?.focus();
  }

  function setActivity(next) {
    if (next !== 'cpu') setClock(current => current.running ? { ...current, running: false } : current);
    setMode(next);
  }

  useEffect(() => {
    function followAddress() {
      const target = addressTarget();
      const next = linkedMode(initialMode, target);
      if (!next) return;
      setActivity(next);
      if (target === tabAnchor(initialMode, next)) {
        const tab = document.getElementById(target);
        if (tab?.getClientRects().length) tab.focus({ preventScroll: true });
      }
    }
    followAddress();
    window.addEventListener('hashchange', followAddress);
    window.addEventListener('popstate', followAddress);
    return () => {
      window.removeEventListener('hashchange', followAddress);
      window.removeEventListener('popstate', followAddress);
    };
  }, [initialMode]);

  function chooseTab(next, updateAddress) {
    setActivity(next);
    if (!updateAddress) return;
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = tabAnchor(initialMode, next);
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
  }

  function navigateTabs(event) {
    const tabs = Array.from(event.currentTarget.querySelectorAll('[role="tab"]'));
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const indexToFocus = (next + tabs.length) % tabs.length;
    tabs[indexToFocus].focus();
    chooseTab(ACTIVITIES[indexToFocus].mode, true);
  }

  function stepCpu() {
    setClock(current => ({ tick: Math.min(LAST_TICK, current.tick + 1), running: false }));
  }

  function resetCpu() {
    setClock({ tick: 0, running: false });
  }

  useEffect(() => {
    if (!autoRun) return;
    const timer = setInterval(() => {
      setClock(current => {
        if (!current.running) return current;
        const tick = Math.min(LAST_TICK, current.tick + 1);
        return { tick, running: tick < LAST_TICK };
      });
    }, 1000 / rate);
    return () => clearInterval(timer);
  }, [autoRun, rate]);

  useEffect(() => {
    if (!autoRun) return;
    const stop = () => setClock(current => ({ ...current, running: false }));
    const watchTab = () => { if (document.hidden) stop(); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    observer.observe(cpuPanel.current);
    document.addEventListener('visibilitychange', watchTab);
    watchTab();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', watchTab);
    };
  }, [autoRun]);

  return (
    <div className="pw-lab learning-lab logic-lab"
      id={initialMode === 'gates' && mode === 'gates' ? 'mission-logic-alarm' : undefined}>
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <GitFork size={14} aria-hidden="true" />
            مدار و پردازنده
          </span>
          <h4 className="pw-lab-title">{ACTIVITY_TITLES[mode]}</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش مدار و پردازنده" onKeyDown={navigateTabs}>
          {ACTIVITIES.map(({ mode: tab, label, Icon }) => {
            const anchor = tabAnchor(initialMode, tab);
            const simulator = anchor === 'cpu-instructions';
            return (
              <button key={tab} type="button" role="tab" id={anchor}
                data-reveals-mission={initialMode === 'gates' && tab === 'gates' ? 'mission-logic-alarm' : undefined}
                data-book-title={simulator ? label : undefined}
                data-book-aliases={simulator ? 'گرفتن دستور|فهمیدن دستور|انجام دادن دستور|چرخه دستور|نوبت دستور بعدی است|امتیاز پارسا را قدم به قدم حساب کن|LOAD 5|ADD 4|MUL 2|fetch decode execute|instruction cycle' : undefined}
                data-book-terms={simulator ? 'شبیه‌ساز دستورهای برنامه امتیاز ستاره پردازنده واکشی اجرا CPU instructions LOAD ADD MUL SHOW' : undefined}
                aria-selected={mode === tab} tabIndex={mode === tab ? 0 : -1}
                aria-controls={mode === tab ? anchor + '-panel' : undefined}
                className={'pw-seg-tab' + (mode === tab ? ' is-active' : '')}
                onFocus={() => setActivity(tab)}
                onMouseDown={event => {
                  // A shorter panel can move the tab before mouse-up. Focus it once the click lands.
                  if (event.button === 0) event.preventDefault();
                }}
                onClick={event => {
                  if (event.isTrusted) event.currentTarget.focus({ preventScroll: true });
                  chooseTab(tab, event.isTrusted);
                }}>
                <Icon size={14} aria-hidden="true" /><span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'gates' && (
        <div className="pw-lab-body" role="tabpanel" id={tabAnchor(initialMode, 'gates') + '-panel'} aria-labelledby={tabAnchor(initialMode, 'gates')}>
          <div className="alarm-task">
            <Puzzle size={22} aria-hidden="true" />
            <div><h5>مأموریت ۲ · دزدگیر کارگاه</h5>
              <p>چراغ باید فقط وقتی روشن شود که در باز باشد و دزدگیر آماده باشد. یک دروازه انتخاب کن. چهار حالتِ جدول را روی آن امتحان کن تا ببینی برای دزدگیر به درد می‌خورد یا نه.</p>
            </div>
            {missionSolved && <span className="alarm-earned"><CheckCircle2 size={16} aria-hidden="true" />نشان گرفتی</span>}
          </div>
          <div className="pw-gate-selector">
            {Object.values(GATES).map((g) => (
              <button
                key={g.id}
                ref={g.id === 'OR' ? firstTrialGate : undefined}
                type="button"
                className={`pw-pill-btn ${gateId === g.id ? 'is-active' : ''}`}
                aria-pressed={gateId === g.id}
                onClick={() => showCircuit(g.id, gateInputs)}
              >
                {g.name}
              </button>
            ))}
          </div>

          <p className="pw-lab-intro">{gate.rule}</p>

          <div className="pw-circuit-stage" dir="ltr">
            <div className="pw-circuit-inputs" dir="rtl">
              <button
                type="button"
                className={`pw-io-toggle ${inA ? 'is-on' : ''}`}
                aria-pressed={Boolean(inA)}
                onClick={() => flipInput(0)}
              >
                <span className="alarm-input-label"><Door size={20} aria-hidden="true" />درِ کارگاه · A</span>
                <strong>{inA ? '۱ · باز' : '۰ · بسته'}</strong>
              </button>
              {gateId !== 'NOT' && (
                <button
                  type="button"
                  className={`pw-io-toggle ${inB ? 'is-on' : ''}`}
                    aria-pressed={Boolean(inB)}
                  onClick={() => flipInput(1)}
                >
                  <span className="alarm-input-label"><Shield size={20} aria-hidden="true" />دزدگیر · B</span>
                  <strong>{inB ? '۱ · آماده' : '۰ · خاموش'}</strong>
                </button>
              )}
            </div>

            <svg
              viewBox="0 0 360 150"
              className="pw-circuit-svg"
              role="img"
              aria-label={`مدار دروازه ${gateId}`}
            >
              {/* Wire A */}
              <path
                d={gateId === 'NOT' ? 'M 10 75 L 135 75' : 'M 10 42 L 95 42 L 150 58'}
                className={`pw-wire ${inA ? 'is-live' : ''}`}
              />
              {/* Wire B */}
              {gateId !== 'NOT' && (
                <path
                  d="M 10 108 L 95 108 L 150 92"
                  className={`pw-wire ${inB ? 'is-live' : ''}`}
                />
              )}
              {/* Output Wire */}
              <path
                d="M 225 75 L 340 75"
                className={`pw-wire ${gateOut ? 'is-live-out' : ''}`}
              />
              <GateSymbol gate={gateId} x="130" y="36" width="97" height="78" on={gateOut} />
              {/* Output Lamp */}
              <circle
                cx="336"
                cy="75"
                r="16"
                className={`pw-lamp ${gateOut ? 'is-lit' : ''}`}
              />
              <text x="336" y="80" textAnchor="middle" className="pw-lamp-text">
                {gateOut}
              </text>
            </svg>

            <div className={`pw-circuit-result ${gateOut ? 'is-on' : ''}`} dir="rtl">
              <span>چراغِ دزدگیر</span>
              <strong>{gateOut ? '۱ · چراغ روشن' : '۰ · چراغ خاموش'}</strong>
            </div>
          </div>

          <div className="logic-checks">
            <div className="alarm-report">
              <h5>این بار در کارگاه چه شد؟</h5>
              <p role="status">{alarmObservation(gateId, inA, inB, gateOut)}</p>
              {gateId !== 'NOT' && <>
                <p className="alarm-progress"><bdi>{gateId}</bdi><span> · {fa(shownTrials.length)} از ۴ حالت را دیدی</span></p>
                {shownTrials.length === 4 && <p>{gateId === 'AND'
                  ? 'هر چهار آزمایش درست بود! با این دروازه چراغ فقط به‌موقع روشن می‌شود.'
                  : 'در جدول کنار بعضی حالت‌ها ضربدر هست. این دروازه در آن حالت‌ها درست خبر نمی‌دهد. دروازه‌ی دیگری را امتحان کن.'}</p>}
              </>}
              {(shownTrials.length === 4 || missionSolved) && <button type="button" className="pw-ghost-btn alarm-restart" onClick={restartAlarm}>
                <RotateCcw size={15} aria-hidden="true" />از نو آزمایش کن
              </button>}
            </div>
            <table className="logic-states">
              <caption>حالت‌های این مدار را امتحان کن</caption>
              <thead><tr>
                <th scope="col">درِ کارگاه <bdi>A</bdi></th>
                {gateId !== 'NOT' && <th scope="col">دزدگیر <bdi>B</bdi></th>}
                <th scope="col">چراغ</th>
                <th scope="col">آزمایش</th>
              </tr></thead>
              <tbody>
                {testInputs.map(([a, b]) => {
                  const output = gate.fn(a, b);
                  const active = a === inA && (b === undefined || b === inB);
                  const bits = b === undefined ? String(a) : `${a}${b}`;
                  const tried = shownTrials.includes(bits);
                  const correct = output === Number(Boolean(a && b));
                  const Mark = correct ? CheckCircle2 : CircleX;
                  return <tr key={bits} data-inputs={bits} aria-current={active ? 'true' : undefined}>
                    <td>{fa(a)}</td>
                    {b !== undefined && <td>{fa(b)}</td>}
                    <td><span className={`logic-state-lamp ${output ? 'is-lit' : ''}`} />{output ? 'روشن' : 'خاموش'}</td>
                    <td><button type="button" aria-pressed={active}
                      aria-label={`آزمایش ورودی ${fa(a)}${b === undefined ? '' : ' و ' + fa(b)}${tried ? (correct ? '، چراغ درست خبر داد' : '، چراغ اشتباه خبر داد') : ''}`}
                      onClick={() => showCircuit(gateId, [a, b ?? inB])}>
                      {tried && <Mark size={14} aria-hidden="true" className={correct ? 'alarm-match' : 'alarm-mismatch'} />}
                      {active ? 'روی مدار' : 'امتحان کن'}
                    </button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mode === 'adder' && (
        <div className="pw-lab-body" role="tabpanel" id={tabAnchor(initialMode, 'adder') + '-panel'} aria-labelledby={tabAnchor(initialMode, 'adder')}>
          <p className="pw-lab-intro">دو چراغ جواب را نشان می‌دهند. چراغ یکی‌ها برای یک دانه است و چراغ دوتایی‌ها برای یک جفت. اول فقط یک کلید را روشن کن. حالا دومی را هم روشن کن. دو دانه با هم یک جفت شد! ببین چطور چراغ یکی‌ها خاموش و چراغ دوتایی‌ها روشن می‌شود.</p>

          <div className="pw-circuit-stage" dir="ltr">
            <div className="pw-circuit-inputs" dir="rtl">
              <button
                type="button"
                className={`pw-io-toggle ${inA ? 'is-on' : ''}`}
                aria-pressed={Boolean(inA)}
                onClick={() => flipInput(0)}
              >
                <span>عددِ اول (بیت A)</span>
                <strong dir="ltr">{inA}</strong>
              </button>
              <button
                type="button"
                className={`pw-io-toggle ${inB ? 'is-on' : ''}`}
                aria-pressed={Boolean(inB)}
                onClick={() => flipInput(1)}
              >
                <span>عددِ دوم (بیت B)</span>
                <strong dir="ltr">{inB}</strong>
              </button>
            </div>

            <svg viewBox="0 0 380 175" className="pw-circuit-svg" role="img" aria-label="مدار جمع‌کننده نیمه با XOR و AND">
              {/* Split A to XOR and AND */}
              <path d="M 10 42 L 143 42" className={`pw-wire ${inA ? 'is-live' : ''}`} />
              <path d="M 65 42 L 65 118 L 125 118" className={`pw-wire ${inA ? 'is-live' : ''}`} />
              {/* Split B to XOR and AND */}
              <path d="M 10 138 L 125 138" className={`pw-wire ${inB ? 'is-live' : ''}`} />
              <path d="M 88 138 V 124 M 88 112 V 64 H 143" className={`pw-wire ${inB ? 'is-live' : ''}`} />

              <circle cx="65" cy="42" r="4" className={`logic-junction ${inA ? 'is-live' : ''}`} />
              <circle cx="88" cy="138" r="4" className={`logic-junction ${inB ? 'is-live' : ''}`} />
              <GateSymbol gate="XOR" x="124" y="26" width="87" height="52" on={sumBit} />
              <path d="M 209 52 L 325 52" className={`pw-wire ${sumBit ? 'is-live-out' : ''}`} />
              <circle cx="342" cy="52" r="16" className={`pw-lamp ${sumBit ? 'is-lit' : ''}`} />
              <text x="342" y="57" textAnchor="middle" className="pw-lamp-text">{sumBit}</text>
              <text x="272" y="42" textAnchor="middle" className="pw-wire-caption">یکی‌ها</text>

              <GateSymbol gate="AND" x="123" y="102" width="88" height="52" on={carryBit} />
              <path d="M 209 128 L 325 128" className={`pw-wire ${carryBit ? 'is-live-out' : ''}`} />
              <circle cx="342" cy="128" r="16" className={`pw-lamp ${carryBit ? 'is-lit' : ''}`} />
              <text x="342" y="133" textAnchor="middle" className="pw-lamp-text">{carryBit}</text>
              <text x="272" y="118" textAnchor="middle" className="pw-wire-caption">دوتایی‌ها</text>
            </svg>

            <div className="pw-adder-equation" dir="ltr">
              <span>{inA} + {inB} =</span>
              <strong>{carryBit}{sumBit}₂</strong>
              <span className="pw-adder-dec" dir="rtl">(برابر با عدد {adderDecimal}!)</span>
            </div>
          </div>
          <p className="pw-lab-footnote">
            اینجا هر کلید فقط یک بیت دارد. پردازنده برای جمع عددهای بزرگ‌تر، چند مدار جمع را به هم وصل می‌کند. دوتاییِ یک ستون به ستون بعد می‌رود، مثل وقتی که در جمع روی کاغذ یک ده‌تایی را به ستون بعد می‌بری.
          </p>
        </div>
      )}

      {mode === 'cpu' && (
        <div className="pw-lab-body" role="tabpanel" id={tabAnchor(initialMode, 'cpu') + '-panel'} aria-labelledby={tabAnchor(initialMode, 'cpu')} ref={cpuPanel}>
          <div className="pw-cpu-controls">
            <button type="button" className="pw-primary-btn" onClick={finished ? undefined : stepCpu}
              aria-disabled={finished} tabIndex={finished ? -1 : undefined}>
              <ChevronLeft size={15} aria-hidden="true" />
              <span>قدم بعدی</span>
            </button>
            <button type="button" className="pw-pill-btn cpu-back" aria-disabled={clock.tick === 0}
              tabIndex={clock.tick === 0 ? -1 : undefined}
              onClick={clock.tick === 0 ? undefined : () => setClock(current => ({ tick: Math.max(0, current.tick - 1), running: false }))}>
              <ChevronRight size={15} aria-hidden="true" />قدم قبل
            </button>
            <button
              type="button"
              className={`pw-pill-btn cpu-autoplay ${autoRun ? 'is-active' : ''}`}
              aria-disabled={finished}
              tabIndex={finished ? -1 : undefined}
              aria-pressed={autoRun}
              onClick={finished ? undefined : () => setClock(current => ({ ...current, running: !current.running }))}
            >
              {autoRun ? <Pause size={14} /> : <Play size={14} />}
              <span>{autoRun ? 'مکث' : 'اجرای خودکار'}</span>
            </button>
            <button type="button" className="pw-ghost-btn cpu-reset" onClick={resetCpu}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>از اول</span>
            </button>

            <label className="pw-slider-inline">
              <span>سرعت نمایش</span>
              <input
                type="range"
                min="0"
                max={PLAY_RATES.length - 1}
                step="1"
                value={rateIndex}
                aria-label="سرعت نمایش قدم‌ها"
                aria-valuetext={rateLabel}
                onChange={(e) => setRateIndex(Number(e.target.value))}
                className="pw-range"
              />
              <strong className="pw-tabular">{rateLabel}</strong>
            </label>
          </div>

          <div className="cpu-step-record">
            <div className="cpu-step-heading">
              <strong>در این قدم چه شد؟</strong>
              <span>{fa(clock.tick)} از {fa(LAST_TICK)} قدم</span>
            </div>
            <div className="pw-cpu-phases cpu-step-strip" aria-label="سه قدم هر دستور">
              {PHASES.map((phase, index) => (
                <div key={phase.id} aria-current={frame.phase === index ? 'step' : undefined}
                  className={'pw-cpu-phase-pill' + (frame.phase === index ? ' is-active' : '')}>
                  <strong>{phase.label}</strong>
                </div>
              ))}
            </div>
            <p className="pw-cpu-explain" aria-live={autoRun ? 'off' : 'polite'}>{frame.message}</p>
          </div>
          <div className="pw-cpu-board cpu-pipeline">
            <div className={'pw-cpu-unit cpu-memory' + (frame.phase === 0 ? ' is-lit' : '')}>
              <div className="pw-cpu-unit-title"><MemoryStick aria-hidden="true" />حافظه‌ی رم</div>
              <div className="pw-ram-list">
                {CPU_PROGRAM.map((item, index) => (
                  <div key={item.op} className={'pw-ram-row' + (frame.pc === index ? ' is-current' : '')}>
                    <span className="pw-ram-addr">{fa(index + 1)}</span>
                    <strong>{item.label}</strong><code dir="ltr">{command(item)}</code>
                  </div>
                ))}
              </div>
            </div>
            <div className={'cpu-transfer' + (frame.phase === 0 ? ' active' : '')} aria-hidden="true"><ArrowLeft /></div>
            <div className={'pw-cpu-unit cpu-core' + (frame.pc !== null && !finished ? ' is-lit' : '')}>
              <div className="pw-cpu-unit-title"><Cpu aria-hidden="true" />داخل پردازنده</div>
              <div className="pw-cpu-regs">
                <div className="pw-reg-box"><span>دستور رسیده</span><code dir="ltr">{instruction ? command(instruction) : '—'}</code></div>
                <div className="pw-reg-box is-highlight"><span>خانه‌ی امتیاز</span><strong>{fa(frame.score)}</strong></div>
              </div>
              <div className="cpu-stars" aria-hidden="true">
                {Array.from({ length: frame.score }, (_, index) => (
                  <Star key={index} className={index >= scoreBeforeStep ? 'cpu-star-new' : undefined} />
                ))}
              </div>
            </div>
            <div className={'cpu-transfer' + (finished ? ' active' : '')} aria-hidden="true"><ArrowLeft /></div>
            <div className={'pw-cpu-unit cpu-output' + (frame.output !== null ? ' is-lit-out' : '')}>
              <div className="pw-cpu-unit-title"><Monitor aria-hidden="true" />نمایشگر</div>
              <div className="cpu-monitor">
                <div className="pw-mini-screen">
                  <span className="pw-mini-screen-lbl">{frame.output === null ? 'منتظر پیام' : 'امتیاز بازی'}</span>
                  <strong>{frame.output === null ? '—' : fa(frame.output)}</strong>
                </div>
              </div>
            </div>
          </div>
          <p className="pw-lab-footnote">
            هر ستاره در شکل یک امتیاز است. ستاره‌های تازه توخالی‌اند. پردازنده خودِ عدد را نگه می‌دارد. با «قدم قبل» می‌توانی دوباره نگاه کنی.
          </p>
        </div>
      )}
    </div>
  );
}
