import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  Fan,
  AlertTriangle,
  CheckCircle2,
  Puzzle,
} from 'lucide-react';
import './thermalLab.css';

const WORKLOADS = [
  { id: 'idle', label: 'بیکار (صفحهٔ دسکتاپ)', watts: 15 },
  { id: 'web', label: 'تماشای ویدیو و وب', watts: 35 },
  { id: 'minecraft', label: 'ماینکرفت با شیدر', watts: 65 },
  { id: 'heavy', label: 'بازیِ سنگینِ سه‌بعدی', watts: 95 },
];

export default function ThermalPhysicsLab({
  missionSolved = false,
  onMissionComplete,
}) {
  const [workloadId, setWorkloadId] = useState('minecraft');
  const [coolerFanPct, setCoolerFanPct] = useState(55);
  const [caseFans, setCaseFans] = useState(3);
  const [thermalPaste, setThermalPaste] = useState(true);
  const [crisisActive, setCrisisActive] = useState(false);

  const panel = useRef(null);
  const [inView, setInView] = useState(false);
  const [simulation, setSimulation] = useState(() => ({
    history: Array(36).fill(54),
    tick: 0,
  }));
  const { history, tick } = simulation;
  const temp = history[history.length - 1];

  const workload = WORKLOADS.find((w) => w.id === workloadId) || WORKLOADS[2];

  // Physics equilibrium calculation
  const ambient = 24;
  const pastePenalty = thermalPaste ? 0 : 22;
  const fanCooling = 0.24 + (coolerFanPct / 100) * 0.85;
  const caseAirflowBonus = 0.72 + (caseFans / 3) * 0.34;
  const effectiveCooling = fanCooling * caseAirflowBonus;
  const targetTemp = Math.min(
    102,
    Math.max(27, ambient + (workload.watts * 0.45) / effectiveCooling + pastePenalty)
  );

  // Noise level (dB)
  const noiseDb = Math.round(
    22 + (coolerFanPct / 100) * 18 + (caseFans / 3) * 5
  );

  // Real thermal throttling above 92°C
  const isThrottling = temp >= 92;
  const clockGhz = isThrottling
    ? Math.max(1.8, 4.4 - (temp - 91) * 0.28).toFixed(1)
    : workload.watts >= 60
      ? '4.4'
      : '3.6';

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const timer = setInterval(() => {
      setSimulation(({ history: samples, tick: frame }) => {
        const previous = samples[samples.length - 1];
        const next = previous + (targetTemp - previous) * 0.16;
        return { history: [...samples.slice(1), next], tick: frame + 1 };
      });
    }, 180);
    return () => clearInterval(timer);
  }, [inView, targetTemp]);

  // Check the equilibrium as well as the thermometer: switching briefly to idle
  // must not award the mission for a setup that will overheat in the game.
  useEffect(() => {
    if (crisisActive && workloadId === 'heavy' && thermalPaste &&
        targetTemp <= 68 && temp <= 68 && noiseDb <= 42) {
      setCrisisActive(false);
      if (!missionSolved) onMissionComplete?.('mission-thermal-rescue');
    }
  }, [crisisActive, workloadId, thermalPaste, targetTemp, temp, noiseDb, missionSolved, onMissionComplete]);

  const startCrisis = () => {
    setCrisisActive(true);
    setWorkloadId('heavy');
    setCoolerFanPct(12);
    setCaseFans(0);
    setThermalPaste(false);
    setSimulation({ history: Array(36).fill(99), tick: 0 });
  };

  const dieColor =
    temp >= 88 ? '#ef4444' : temp >= 70 ? '#f59e0b' : '#4d9874';

  const showCompleted = missionSolved && !crisisActive;
  const chartY = (degrees) => 78 - ((degrees - 20) / 85) * 66;
  const chartPoints = history
    .map((v, i) => {
      const x = 12 + (i / (history.length - 1)) * 276;
      const y = chartY(v);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div ref={panel} className="pw-lab thermal-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Flame size={14} aria-hidden="true" />
            آزمایش خنک‌کردن
          </span>
          <h4 className="pw-lab-title">با فن، پردازنده را خنک کن.</h4>
        </div>
        <button
          type="button"
          className="pw-challenge-trigger-btn"
          onClick={startCrisis}
        >
          <AlertTriangle size={14} aria-hidden="true" />
          <span>شروع چالش ۹۹ درجه</span>
        </button>
      </div>

      <div className="pw-lab-body">
        <div className="pw-thermal-layout">
          {/* Animated Cross-Section of Cooler + Heatpipes + CPU Die */}
          <div className="pw-thermal-visual">
            <svg
              viewBox="0 0 340 245"
              className="pw-thermal-svg"
              role="img"
              aria-label={`مقطع کولر پردازنده در دمای ${Math.round(temp)} درجه سانتی‌گراد`}
            >
              {/* Aluminum Fin Stack (42 fins represented cleanly) */}
              <g>
                {Array.from({ length: 16 }).map((_, idx) => (
                  <rect
                    key={idx}
                    x="110"
                    y={24 + idx * 8.5}
                    width="136"
                    height="4.2"
                    rx="1.5"
                    fill="#94a3b8"
                    opacity={0.78}
                  />
                ))}
              </g>

              {/* 4 Copper Heatpipes running from CPU base up through fins */}
              {[130, 158, 198, 226].map((px, i) => (
                <g key={i}>
                  <path
                    d={`M ${px} 202 L ${px} 20`}
                    stroke="#c87d4b"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  {/* Rising hot vapor bubbles inside heatpipe */}
                  <circle
                    cx={px}
                    cy={194 - ((tick * (workload.watts / 18) + i * 38) % 162)}
                    r="2.6"
                    fill={dieColor}
                    opacity="0.95"
                  />
                  <circle
                    cx={px}
                    cy={194 - ((tick * (workload.watts / 18) + i * 38 + 80) % 162)}
                    r="2.2"
                    fill="#fde68a"
                    opacity="0.85"
                  />
                </g>
              ))}

              {/* Left 92mm Cooling Fan blowing cool air across fins */}
              <rect
                x="56"
                y="34"
                width="42"
                height="118"
                rx="7"
                fill="#1f2937"
                stroke="#475569"
                strokeWidth="2"
              />
              <g transform="translate(77 93) scale(.26 1)" aria-hidden="true">
                <circle r="47" fill="#141c2a" stroke="#5f7185" strokeWidth="3" />
                <g transform={`rotate(${coolerFanPct ? tick * coolerFanPct * .09 : 0})`}>
                  {[0, 72, 144, 216, 288].map(angle => (
                    <path key={angle} transform={`rotate(${angle})`}
                      d="M0 -5 Q-18 -28 -10 -42 Q7 -47 17 -32 Q13 -16 4 -4Z" fill="#9ebad3" />
                  ))}
                </g>
                <circle r="8" fill="#d5dfeb" />
              </g>
              {/* Animated airflow streaks */}
              {coolerFanPct > 5 &&
                [52, 78, 104, 130].map((ay, idx) => {
                  const shift = ((tick * (coolerFanPct / 12) + idx * 14) % 44);
                  return (
                    <g key={idx}>
                      <line
                        x1={12 + shift * 0.4}
                        y1={ay}
                        x2={46 + shift * 0.3}
                        y2={ay}
                        stroke="#38bdf8"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        opacity={0.35 + (coolerFanPct / 100) * 0.65}
                      />
                      <line
                        x1={254 + shift * 0.5}
                        y1={ay}
                        x2={292 + shift * 0.5}
                        y2={ay}
                        stroke={dieColor}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        opacity={0.3 + (coolerFanPct / 100) * 0.6}
                      />
                    </g>
                  );
                })}

              {/* Thermal Paste Layer */}
              <rect
                x="116"
                y="198"
                width="124"
                height="6"
                rx="2"
                fill={thermalPaste ? '#cbd5e1' : 'transparent'}
                stroke={thermalPaste ? 'none' : '#ef4444'}
                strokeDasharray={thermalPaste ? 'none' : '4 3'}
              />

              {/* CPU Package & Glowing Silicon Die */}
              <rect
                x="108"
                y="206"
                width="140"
                height="22"
                rx="5"
                fill="#1e293b"
                stroke={dieColor}
                strokeWidth="2.5"
              />
              <rect
                x="136"
                y="211"
                width="84"
                height="12"
                rx="3"
                fill={dieColor}
                opacity="0.92"
              />
              <text
                x="178"
                y="241"
                textAnchor="middle"
                className="pw-svg-caption"
              >
                Intel Core i5-12400F ({workload.watts}W)
              </text>
            </svg>

            {/* Telemetry Cards */}
            <div className="pw-thermal-telemetry">
              <div className={`pw-tele-card ${isThrottling ? 'is-danger' : ''}`}>
                <span>دمای پردازنده</span>
                <strong className="pw-tabular" style={{ color: dieColor }}>
                  {Math.round(temp)}°C
                </strong>
              </div>
              <div className="pw-tele-card">
                <span>سرعت پردازنده</span>
                <strong className="pw-tabular" dir="ltr">
                  {clockGhz} GHz
                </strong>
              </div>
              <div className="pw-tele-card">
                <span>صدای فن‌ها</span>
                <strong className="pw-tabular" dir="ltr">
                  {noiseDb} dB
                </strong>
              </div>
            </div>

            {isThrottling && (
              <div className="pw-throttle-alert">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>
                  پردازنده داغ شده و آرام‌تر کار می‌کند. ببین با زیاد کردن باد چه می‌شود.
                </span>
              </div>
            )}
          </div>

          {/* Controls + Live Temperature Graph */}
          <div className="pw-thermal-controls">
            <div className="pw-control-block">
              <span className="pw-control-label">کارِ کامپیوتر</span>
              <div className="pw-workload-grid">
                {WORKLOADS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    className={`pw-pill-btn ${workloadId === w.id ? 'is-active' : ''}`}
                    aria-pressed={workloadId === w.id}
                    onClick={() => setWorkloadId(w.id)}
                  >
                    <span>{w.label}</span>
                    <small dir="ltr">{w.watts}W</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="pw-control-block">
              <div className="pw-slider-head">
                <span className="pw-control-label">
                  <Fan size={14} aria-hidden="true" />
                  سرعت فن پردازنده
                </span>
                <strong className="pw-tabular">{coolerFanPct}٪</strong>
              </div>
              <input
                type="range"
                min="0"
                aria-label="سرعت فن پردازنده"
                max="100"
                value={coolerFanPct}
                onChange={(e) => setCoolerFanPct(Number(e.target.value))}
                className="pw-range"
              />
            </div>

            <div className="pw-control-block">
              <div className="pw-slider-head">
                <span className="pw-control-label">
                  تعداد فن‌های روشن کیس
                </span>
                <strong className="pw-tabular">{caseFans} فن</strong>
              </div>
              <input
                type="range"
                min="0"
                aria-label="تعداد فن‌های روشن کیس"
                max="3"
                value={caseFans}
                onChange={(e) => setCaseFans(Number(e.target.value))}
                className="pw-range"
              />
            </div>

            <div className="pw-control-block">
              <button
                type="button"
                className={`pw-toggle-row ${thermalPaste ? 'is-on' : 'is-off'}`}
                aria-pressed={thermalPaste}
                onClick={() => setThermalPaste((v) => !v)}
              >
                <span>خمیر بین پردازنده و خنک‌کننده</span>
                <strong>{thermalPaste ? 'هست' : 'نیست'}</strong>
              </button>
            </div>

            {/* Scrolling Temperature Graph */}
            <div className="pw-temp-chart">
              <div className="pw-temp-chart-hdr">
                <span>نمودارِ زندهٔ دما</span>
                <span className="pw-danger-mark">خطِ قرمز: ۹۲°C (محدودیتِ گرمایی)</span>
              </div>
              <svg viewBox="0 0 300 88" className="pw-chart-svg">
                <line x1="12" y1={chartY(92)} x2="288" y2={chartY(92)} stroke="#ef4444" strokeDasharray="4 3" opacity="0.65" />
                <polyline
                  fill="none"
                  stroke={dieColor}
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
              </svg>
            </div>
          </div>
        </div>

        <div
          className={`pw-mission-box ${showCompleted ? 'is-solved' : ''}`}
          id="mission-thermal-rescue"
        >
          <div className="pw-mission-head">
            {showCompleted ? (
              <CheckCircle2 size={18} aria-hidden="true" />
            ) : (
              <Puzzle size={18} aria-hidden="true" />
            )}
            <strong>
              {showCompleted ? 'چالش خنک‌کردن حل شد!' : 'چالش خنک‌کردن بازی'}
            </strong>
          </div>
          <p>
            {showCompleted
              ? 'بازی سنگین اجرا شد و پردازنده خنک ماند. حالا یک تنظیم دیگر را آزمایش کن.'
              : 'چالش ۹۹ درجه را شروع کن. خمیر را بگذار و فن‌ها را تنظیم کن. بازی سنگین باید هم خنک بماند، هم کم‌صدا.'}
          </p>
          <div className="thermal-goals" aria-label="هدف‌های چالش">
            <span data-met={workloadId === 'heavy'}>بازی سنگین</span>
            <span data-met={thermalPaste}>خمیر حرارتی</span>
            <span data-met={temp <= 68 && targetTemp <= 68}>دما تا ۶۸ درجه</span>
            <span data-met={noiseDb <= 42}>صدا تا ۴۲ دسی‌بل</span>
          </div>
          <small>عددها برای این آزمایش شبیه‌سازی شده‌اند.</small>
        </div>
      </div>
    </div>
  );
}
