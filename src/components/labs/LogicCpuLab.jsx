import React, { useState, useEffect } from 'react';
import './learningLabs.css';
import {
  GitFork,
  PlusCircle,
  Cpu,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  CheckCircle2,
  Puzzle,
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
    rule: 'هر چه به ورودی A بدهی، دقیقاً برعکسش را بیرون می‌دهد! (۰ ← ۱ و ۱ ← ۰)',
    fn: (a) => (a ? 0 : 1),
  },
};

const CPU_PROGRAM = [
  { addr: '00', op: 'LOAD 5', desc: 'پنج ستاره داری. عدد ۵ را در خانه‌ی امتیاز بگذار.' },
  { addr: '01', op: 'ADD 4', desc: 'چهار ستاره گرفتی. به امتیازت ۴ تا اضافه کن.' },
  { addr: '02', op: 'MUL 2', desc: 'جایزه گرفتی! امتیازت را دو برابر کن.' },
  { addr: '03', op: 'SHOW', desc: 'امتیاز آخر را روی نمایشگر نشان بده.' },
];

const ACTIVITY_TITLES = {
  gates: 'دو کلید را امتحان کن. چراغ کی روشن می‌شود؟',
  adder: 'این دو کلید روی هم چه عددی می‌سازند؟',
  cpu: 'امتیاز پارسا را قدم به قدم حساب کن.',
};

const PHASES = [
  { id: 'fetch', label: '۱. دستور را بگیر', detail: 'پردازنده دستور بعدی را از حافظه می‌گیرد.' },
  { id: 'decode', label: '۲. دستور را بخوان', detail: 'پردازنده می‌فهمد دستور چه کاری می‌خواهد.' },
  { id: 'execute', label: '۳. انجامش بده', detail: 'پردازنده عدد را عوض می‌کند یا به نمایشگر می‌فرستد.' },
];

export default function LogicCpuLab({
  initialMode = 'gates', // 'gates' | 'adder' | 'cpu'
  missionSolved = false,
  onMissionComplete,
}) {
  const [mode, setMode] = useState(initialMode);
  const [gateId, setGateId] = useState('OR');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);

  // Track mission 2: prove AND alarm works (select AND, test both on -> output 1)
  const [testedFalseAlarm, setTestedFalseAlarm] = useState(false);

  // Mini-CPU State
  const [pc, setPc] = useState(0); // instruction index 0..3
  const [phaseIdx, setPhaseIdx] = useState(0); // 0 fetch, 1 decode, 2 execute
  const [acc, setAcc] = useState(0);
  const [screenOut, setScreenOut] = useState('—');
  const [tickCount, setTickCount] = useState(0);
  const [autoRun, setAutoRun] = useState(false);
  const [clockHz, setClockHz] = useState(2);

  const gate = GATES[gateId];
  const gateOut = gate.fn(inA, inB);

  // Half-Adder outputs
  const sumBit = inA !== inB ? 1 : 0; // XOR
  const carryBit = inA && inB ? 1 : 0; // AND
  const adderDecimal = carryBit * 2 + sumBit;

  useEffect(() => {
    if (gateId === 'AND' && ((inA === 1 && inB === 0) || (inA === 0 && inB === 1))) {
      setTestedFalseAlarm(true);
    }
    if (
      !missionSolved &&
      mode === 'gates' &&
      gateId === 'AND' &&
      inA === 1 &&
      inB === 1 &&
      gateOut === 1
    ) {
      onMissionComplete?.('mission-logic-alarm');
    }
  }, [gateId, inA, inB, gateOut, mode, missionSolved, onMissionComplete]);

  const finished = screenOut !== '—';
  const stepCpu = () => {
    if (finished) return;
    setTickCount((t) => t + 1);
    if (phaseIdx < 2) {
      setPhaseIdx(phaseIdx + 1);
      return;
    }
    // Execute current instruction at end of phase 2
    let nextAcc = acc;
    let nextScreen = screenOut;
    if (pc === 0) nextAcc = 5;
    else if (pc === 1) nextAcc = acc + 4;
    else if (pc === 2) nextAcc = acc * 2;
    else if (pc === 3) nextScreen = String(acc);

    setAcc(nextAcc);
    setScreenOut(nextScreen);
    if (pc === 3) {
      setPhaseIdx(2);
      setAutoRun(false);
    } else {
      setPhaseIdx(0);
      setPc(pc + 1);
    }
  };

  const resetCpu = () => {
    setAutoRun(false);
    setPc(0);
    setPhaseIdx(0);
    setAcc(0);
    setScreenOut('—');
    setTickCount(0);
  };

  useEffect(() => {
    if (!autoRun || mode !== 'cpu') return;
    const ms = Math.max(120, Math.round(1000 / clockHz));
    const timer = setTimeout(stepCpu, ms);
    return () => clearTimeout(timer);
  }, [autoRun, mode, clockHz, pc, phaseIdx, acc, screenOut]);

  return (
    <div className="pw-lab learning-lab logic-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <GitFork size={14} aria-hidden="true" />
            مدار و پردازنده
          </span>
          <h4 className="pw-lab-title">{ACTIVITY_TITLES[mode]}</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش مدار و پردازنده">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'gates'}
            className={`pw-seg-tab ${mode === 'gates' ? 'is-active' : ''}`}
            onClick={() => setMode('gates')}
          >
            <GitFork size={14} aria-hidden="true" />
            <span>کلید و چراغ</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'adder'}
            className={`pw-seg-tab ${mode === 'adder' ? 'is-active' : ''}`}
            onClick={() => setMode('adder')}
          >
            <PlusCircle size={14} aria-hidden="true" />
            <span>جمع دو بیت</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'cpu'}
            className={`pw-seg-tab ${mode === 'cpu' ? 'is-active' : ''}`}
            onClick={() => setMode('cpu')}
          >
            <Cpu size={14} aria-hidden="true" />
            <span>قدم‌های پردازنده</span>
          </button>
        </div>
      </div>

      {mode === 'gates' && (
        <div className="pw-lab-body">
          <div className="pw-gate-selector">
            {Object.values(GATES).map((g) => (
              <button
                key={g.id}
                type="button"
                className={`pw-pill-btn ${gateId === g.id ? 'is-active' : ''}`}
                aria-pressed={gateId === g.id}
                onClick={() => setGateId(g.id)}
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
                onClick={() => setInA((v) => (v ? 0 : 1))}
              >
                <span>درِ کارگاه · A</span>
                <strong>{inA ? '۱ · باز' : '۰ · بسته'}</strong>
              </button>
              {gateId !== 'NOT' && (
                <button
                  type="button"
                  className={`pw-io-toggle ${inB ? 'is-on' : ''}`}
                  aria-pressed={Boolean(inB)}
                onClick={() => setInB((v) => (v ? 0 : 1))}
                >
                  <span>دزدگیر · B</span>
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
                d={gateId === 'NOT' ? 'M 10 75 L 135 75' : 'M 10 42 L 95 42 L 135 58'}
                className={`pw-wire ${inA ? 'is-live' : ''}`}
              />
              {/* Wire B */}
              {gateId !== 'NOT' && (
                <path
                  d="M 10 108 L 95 108 L 135 92"
                  className={`pw-wire ${inB ? 'is-live' : ''}`}
                />
              )}
              {/* Output Wire */}
              <path
                d="M 225 75 L 340 75"
                className={`pw-wire ${gateOut ? 'is-live-out' : ''}`}
              />
              {/* Gate Chip */}
              <rect
                x="130"
                y="36"
                width="96"
                height="78"
                rx="14"
                className={`pw-gate-chip ${gateOut ? 'is-lit' : ''}`}
              />
              <text x="178" y="81" textAnchor="middle" className="pw-gate-label">
                {gateId}
              </text>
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
              <span>خروجی مدار</span>
              <strong>{gateOut ? '۱ · چراغ روشن' : '۰ · چراغ خاموش'}</strong>
            </div>
          </div>

          <div
            className={`pw-mission-box ${missionSolved ? 'is-solved' : ''}`}
            id={initialMode === 'gates' ? 'mission-logic-alarm' : undefined}
          >
            <div className="pw-mission-head">
              {missionSolved ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <Puzzle size={18} aria-hidden="true" />
              )}
              <strong>
                {missionSolved
                  ? 'ماموریت ۲ حل شد! دزدگیرِ هوشمندِ کارگاه آماده است!'
                  : 'ماموریت ۲: مدارِ دزدگیرِ هوشمند را بساز!'}
              </strong>
            </div>
            <p>
              {missionSolved ? (
                <>
                  آفرین مهندس! با دروازهٔ <strong dir="ltr">AND</strong>، آژیر فقط وقتی به صدا درمی‌آید که <strong>هم</strong> در باز باشد و <strong>هم</strong> دزدگیر آماده باشد! {testedFalseAlarm ? 'حتی حالتِ خطا را هم امتحان کردی!' : ''}
                </>
              ) : (
                <>
                  می‌خواهیم آژیر فقط زمانی روشن شود (<strong>خروجی ۱</strong>) که <strong>هم در باز باشد (A=1)</strong> و <strong>هم دزدگیر آماده باشد (B=1)</strong>. دروازهٔ درست را انتخاب کن و روشن شدنش را آزمایش کن!
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {mode === 'adder' && (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">دو چراغ جواب را نشان می‌دهند. چراغ یکی‌ها برای یک دانه است و چراغ دوتایی‌ها برای یک جفت. اول فقط یک کلید را روشن کن. حالا دومی را هم روشن کن. دو دانه با هم یک جفت شد! ببین چطور چراغ یکی‌ها خاموش و چراغ دوتایی‌ها روشن می‌شود.</p>

          <div className="pw-circuit-stage" dir="ltr">
            <div className="pw-circuit-inputs" dir="rtl">
              <button
                type="button"
                className={`pw-io-toggle ${inA ? 'is-on' : ''}`}
                aria-pressed={Boolean(inA)}
                onClick={() => setInA((v) => (v ? 0 : 1))}
              >
                <span>عددِ اول (بیت A)</span>
                <strong dir="ltr">{inA}</strong>
              </button>
              <button
                type="button"
                className={`pw-io-toggle ${inB ? 'is-on' : ''}`}
                aria-pressed={Boolean(inB)}
                onClick={() => setInB((v) => (v ? 0 : 1))}
              >
                <span>عددِ دوم (بیت B)</span>
                <strong dir="ltr">{inB}</strong>
              </button>
            </div>

            <svg viewBox="0 0 380 175" className="pw-circuit-svg" role="img" aria-label="مدار جمع‌کننده نیمه با XOR و AND">
              {/* Split A to XOR and AND */}
              <path d="M 10 42 L 125 42" className={`pw-wire ${inA ? 'is-live' : ''}`} />
              <path d="M 65 42 L 65 118 L 125 118" className={`pw-wire ${inA ? 'is-live' : ''}`} />
              {/* Split B to XOR and AND */}
              <path d="M 10 138 L 125 138" className={`pw-wire ${inB ? 'is-live' : ''}`} />
              <path d="M 88 138 L 88 64 L 125 64" className={`pw-wire ${inB ? 'is-live' : ''}`} />

              {/* XOR Gate -> Sum (ones digit) */}
              <rect x="125" y="26" width="84" height="52" rx="10" className={`pw-gate-chip ${sumBit ? 'is-lit' : ''}`} />
              <text x="167" y="57" textAnchor="middle" className="pw-gate-label">XOR</text>
              <path d="M 209 52 L 325 52" className={`pw-wire ${sumBit ? 'is-live-out' : ''}`} />
              <circle cx="342" cy="52" r="16" className={`pw-lamp ${sumBit ? 'is-lit' : ''}`} />
              <text x="342" y="57" textAnchor="middle" className="pw-lamp-text">{sumBit}</text>
              <text x="272" y="42" textAnchor="middle" className="pw-wire-caption">یکی‌ها</text>

              {/* AND Gate -> Carry (twos digit) */}
              <rect x="125" y="102" width="84" height="52" rx="10" className={`pw-gate-chip ${carryBit ? 'is-lit' : ''}`} />
              <text x="167" y="133" textAnchor="middle" className="pw-gate-label">AND</text>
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
        <div className="pw-lab-body">
          <div className="pw-cpu-controls">
            <button type="button" className="pw-primary-btn" onClick={stepCpu} disabled={finished}>
              <StepForward size={15} aria-hidden="true" />
              <span>قدم بعدی</span>
            </button>
            <button
              type="button"
              className={`pw-pill-btn ${autoRun ? 'is-active' : ''}`}
              disabled={finished}
              aria-pressed={autoRun}
              onClick={() => setAutoRun((v) => !v)}
            >
              {autoRun ? <Pause size={14} /> : <Play size={14} />}
              <span>{autoRun ? 'مکث' : 'اجرای خودکار'}</span>
            </button>
            <button type="button" className="pw-ghost-btn" onClick={resetCpu}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>از اول</span>
            </button>

            <label className="pw-slider-inline">
              <span>تپش در ثانیه</span>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={clockHz}
                onChange={(e) => setClockHz(Number(e.target.value))}
                className="pw-range"
              />
              <strong className="pw-tabular">{clockHz.toLocaleString('fa')}</strong>
            </label>
          </div>

          {/* 3-phase status indicator */}
          <div className="pw-cpu-phases">
            {PHASES.map((ph, idx) => (
              <div
                key={ph.id}
                className={`pw-cpu-phase-pill ${!finished && phaseIdx === idx ? 'is-active' : ''}`}
              >
                <strong>{ph.label}</strong>
                <span>{ph.detail}</span>
              </div>
            ))}
          </div>

          {/* Mini-Computer Visual Architecture */}
          <div className="pw-cpu-board">
            <div className={`pw-cpu-unit ${phaseIdx === 0 ? 'is-lit' : ''}`}>
              <div className="pw-cpu-unit-title">حافظهٔ رم (RAM)</div>
              <div className="pw-ram-list" dir="ltr">
                {CPU_PROGRAM.map((ins, idx) => (
                  <div
                    key={ins.addr}
                    className={`pw-ram-row ${!finished && pc === idx ? 'is-current' : ''}`}
                  >
                    <span className="pw-ram-addr">[{ins.addr}]</span>
                    <code>{ins.op}</code>
                  </div>
                ))}
              </div>
            </div>

            <div className={`pw-cpu-unit ${!finished && phaseIdx >= 1 ? 'is-lit' : ''}`}>
              <div className="pw-cpu-unit-title">داخل پردازنده</div>
              <div className="pw-cpu-regs">
                <div className="pw-reg-box">
                  <span>دستور</span>
                  <code dir="ltr">{CPU_PROGRAM[pc].op}</code>
                </div>
                <div className="pw-reg-box is-highlight">
                  <span>خانه‌ی امتیاز</span>
                  <strong className="pw-tabular">{acc}</strong>
                </div>
                <div className="pw-reg-box">
                  <span>تپش‌ها</span>
                  <strong className="pw-tabular">{tickCount}</strong>
                </div>
              </div>
              <p className="pw-cpu-explain">{finished ? 'تمام شد! امتیاز ۱۸ روی نمایشگر است. برای بازی دوباره «از اول» را بزن.' : CPU_PROGRAM[pc].desc}</p>
            </div>

            <div className={`pw-cpu-unit ${screenOut !== '—' ? 'is-lit-out' : ''}`}>
              <div className="pw-cpu-unit-title">خروجی (مانیتور)</div>
              <div className="pw-mini-screen">
                <span className="pw-mini-screen-lbl">امتیاز</span>
                <strong className="pw-tabular">{screenOut}</strong>
              </div>
            </div>
          </div>

          <p className="pw-lab-footnote">
            در این بازی هر دستور سه قدم دارد. با «اجرای خودکار» ببین عددِ خانه‌ی امتیاز چه وقت عوض می‌شود. پردازنده‌ی کامپیوترت در یک ثانیه میلیاردها تپش دارد.
          </p>
        </div>
      )}
    </div>
  );
}
