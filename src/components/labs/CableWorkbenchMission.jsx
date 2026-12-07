import React, { useState, useEffect } from 'react';
import {
  Cable,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Puzzle,
  Sparkles,
  Power,
} from 'lucide-react';
import CablePlug from './CablePlug';
import './cableBench.css';

const CABLES = [
  { id: 'keyboard', label: 'صفحه‌کلید', type: 'USB-A', plug: 'usb', active: 'تایپ آماده است', color: '#82b6ea' },
  { id: 'mouse', label: 'ماوس', type: 'USB-A', plug: 'usb', active: 'ماوس آماده است', color: '#83c9db' },
  { id: 'monitor', label: 'مانیتور', type: 'HDMI', plug: 'hdmi', active: 'تصویر دارد', color: '#e5b770' },
  { id: 'headphone', label: 'هدفون', type: 'فیش سبز', plug: 'jack', active: 'خروجی صدا آماده است', color: '#81c79f' },
  { id: 'mic', label: 'میکروفون', type: 'فیش صورتی', plug: 'jack', active: 'ورودی صدا آماده است', color: '#e6a4c7' },
  { id: 'ethernet', label: 'کابل شبکه', type: 'RJ-45', plug: 'lan', active: 'به شبکه وصل است', color: '#b9a0ec' },
  { id: 'power', label: 'کابل برق', type: 'IEC C13', plug: 'iec', active: 'برق می‌رسد', color: '#df9780' },
];

const MB_MAIN_PORTS = [
  {
    id: 'usb_kb',
    title: 'USB 2.0',
    sub: 'درگاهِ مشکی (مادربرد)',
    kind: 'usb2',
    accepts: ['keyboard', 'mouse'],
  },
  {
    id: 'mb_hdmi_trap',
    title: 'HDMI مادربرد',
    sub: 'خروجیِ تصویرِ بُردِ اصلی',
    kind: 'hdmi',
    accepts: [],
    isTrap: true,
  },
  {
    id: 'usb_mouse',
    title: 'USB 3.2',
    sub: 'درگاهِ آبیِ پرسرعت',
    kind: 'usb3',
    tint: '#38bdf8',
    accepts: ['mouse', 'keyboard'],
  },
  {
    id: 'lan_rj45',
    title: 'RJ-45 LAN',
    sub: 'درگاهِ شبکه و مودم',
    kind: 'lan',
    tint: '#a78bfa',
    accepts: ['ethernet'],
  },
];

const MB_AUDIO_PORTS = [
  {
    id: 'audio_green',
    title: 'فیشِ سبز',
    sub: 'خروجیِ صدا',
    kind: 'jack',
    tint: '#4ade80',
    accepts: ['headphone'],
  },
  {
    id: 'audio_pink',
    title: 'فیشِ صورتی',
    sub: 'میکروفون',
    kind: 'jack',
    tint: '#f472b6',
    accepts: ['mic'],
  },
];

const GPU_PORT = {
  id: 'gpu_hdmi',
  title: 'HDMI کارت گرافیک',
  sub: 'خروجیِ تصویرِ RTX 5060 Ti',
  kind: 'hdmi',
  tint: '#f59e0b',
  accepts: ['monitor'],
};

const PSU_PORT = {
  id: 'psu_iec',
  title: 'ورودیِ سه‌شاخه برق (IEC)',
  sub: 'جای کابل برقِ کیس',
  kind: 'iec',
  tint: '#e07a5f',
  accepts: ['power'],
};

function PortIcon({ kind, tint, plugged }) {
  const stroke = plugged ? '#0d0906' : tint || '#c6bba5';
  const fillInner = plugged ? 'rgba(13,9,6,0.22)' : '#0b0805';

  if (kind === 'usb2' || kind === 'usb3') {
    const tongue = plugged ? '#0d0906' : kind === 'usb3' ? '#38bdf8' : '#78716c';
    return (
      <svg viewBox="0 0 32 16" className="pw-port-icon" aria-hidden="true">
        <rect x="1.5" y="1.5" width="29" height="13" rx="2.5" fill={fillInner} stroke={stroke} strokeWidth="1.6" />
        <rect x="5" y="4.5" width="22" height="4" rx="1" fill={tongue} />
      </svg>
    );
  }

  if (kind === 'hdmi') {
    return (
      <svg viewBox="0 0 32 16" className="pw-port-icon" aria-hidden="true">
        <polygon
          points="3,2.5 29,2.5 29,9.5 25,13.5 7,13.5 3,9.5"
          fill={fillInner}
          stroke={stroke}
          strokeWidth="1.6"
        />
        <line x1="7" y1="8" x2="25" y2="8" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }

  if (kind === 'lan') {
    return (
      <svg viewBox="0 0 28 24" className="pw-port-icon is-sq" aria-hidden="true">
        <rect x="2" y="2" width="24" height="20" rx="2.5" fill={fillInner} stroke={stroke} strokeWidth="1.6" />
        <path d="M 8 18 L 8 11 L 11 11 L 11 8 L 17 8 L 17 11 L 20 11 L 20 18 Z" fill="none" stroke={stroke} strokeWidth="1.5" />
        <rect x="4" y="4" width="3.5" height="2.5" rx="0.6" fill={plugged ? '#0d0906' : '#4ade80'} />
        <rect x="20.5" y="4" width="3.5" height="2.5" rx="0.6" fill={plugged ? '#0d0906' : '#f59e0b'} />
      </svg>
    );
  }

  if (kind === 'jack') {
    return (
      <svg viewBox="0 0 22 22" className="pw-port-icon is-round" aria-hidden="true">
        <circle cx="11" cy="11" r="8.5" fill={fillInner} stroke={stroke} strokeWidth="2.4" />
        <circle cx="11" cy="11" r="3.6" fill={plugged ? '#0d0906' : '#050403'} stroke={stroke} strokeWidth="1" />
      </svg>
    );
  }

  // IEC C14 3-prong power socket
  return (
    <svg viewBox="0 0 34 24" className="pw-port-icon is-iec" aria-hidden="true">
      <polygon
        points="6,2.5 28,2.5 32,7.5 32,21.5 2,21.5 2,7.5"
        fill={fillInner}
        stroke={stroke}
        strokeWidth="1.6"
      />
      <rect x="15.5" y="6" width="3" height="5.5" rx="0.7" fill={stroke} />
      <rect x="8.5" y="13" width="3" height="5.5" rx="0.7" fill={stroke} />
      <rect x="22.5" y="13" width="3" height="5.5" rx="0.7" fill={stroke} />
    </svg>
  );
}

export default function CableWorkbenchMission({
  missionSolved = false,
  onMissionComplete,
}) {
  const [selectedCableId, setSelectedCableId] = useState('monitor');
  const [connected, setConnected] = useState({}); // portId -> cableId
  const [psuSwitchOn, setPsuSwitchOn] = useState(true);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState({
    type: 'info',
    text: 'یک کابل را انتخاب کن. شکل سرِ آن را ببین و روی جای درستش در پشت کیس بزن.',
  });

  const connectedCableIds = Object.values(connected);
  const allConnected = connectedCableIds.length === CABLES.length;
  const powerPlugged = Boolean(connected.psu_iec);

  const hasPicture = running && Boolean(connected.gpu_hdmi);

  function togglePower() {
    if (!powerPlugged || !psuSwitchOn) {
      setFeedback({ type: 'warn', text: !powerPlugged
        ? 'برق به کیس نمی‌رسد. اول کابل برق را به پاور وصل کن.'
        : 'کلید پاور در پشت کیس روی ۰ است. آن را روی ۱ بگذار و دکمهٔ جلوی کیس را بزن.' });
      return;
    }
    setRunning(!running);
    setFeedback({ type: 'info', text: running
      ? 'کامپیوتر خاموش شد. کابل‌هایی که وصل کرده‌ای سر جای خود هستند.'
      : 'کامپیوتر روشن شد. برای دیدن تصویر، کابل مانیتور باید به کارت گرافیک وصل باشد.' });
  }

  function chooseCable(cable) {
    const port = Object.keys(connected).find((id) => connected[id] === cable.id);
    setSelectedCableId(cable.id);
    if (!port) return;
    const remaining = { ...connected };
    delete remaining[port];
    setConnected(remaining);
    if (cable.id === 'power') setRunning(false);
    setFeedback({ type: 'info', text: cable.id === 'power' && running
      ? 'برق قطع شد و کامپیوتر خاموش شد.'
      : `کابل «${cable.label}» جدا شد. می‌توانی دوباره وصلش کنی.` });
  }

  function togglePsu() {
    setPsuSwitchOn(!psuSwitchOn);
    if (psuSwitchOn) setRunning(false);
    setFeedback({ type: 'info', text: psuSwitchOn
      ? 'کلید پشت کیس روی ۰ است. برق به قطعه‌ها نمی‌رسد.'
      : 'کلید پشت کیس روی ۱ است. برای روشن شدن، کابل برق و دکمهٔ جلوی کیس را امتحان کن.' });
  }

  useEffect(() => {
    if (allConnected && !missionSolved) {
      onMissionComplete?.('mission-cable-workbench');
    }
  }, [allConnected, missionSolved, onMissionComplete]);

  const handlePortClick = (port) => {
    if (!selectedCableId) {
      setFeedback({
        type: 'info',
        text: 'همهٔ کابل‌ها وصل هستند. برای جدا کردن یکی، روی کابل آن در فهرست بزن.',
      });
      return;
    }

    const cable = CABLES.find((c) => c.id === selectedCableId);
    if (!cable) return;

    // Realistic hardware trap: Monitor plugged into Motherboard HDMI on an F-series CPU!
    if (port.id === 'mb_hdmi_trap' && cable.id === 'monitor') {
      setFeedback({
        type: 'warn',
        text: 'سرِ کابل به این درگاه می‌خورد، اما پردازندهٔ پارسا تصویر نمی‌سازد. برای دیدن تصویر، HDMI کارت گرافیک را پیدا کن.',
      });
      return;
    }

    // Wrong audio color feedback
    if (port.id === 'audio_pink' && cable.id === 'headphone') {
      setFeedback({
        type: 'warn',
        text: 'فیشِ صورتی ورودیِ میکروفون (Mic-In) است! فیشِ هدفون یا اسپیکر باید به درگاهِ سبزِ فسفری وصل شود.',
      });
      return;
    }
    if (port.id === 'audio_green' && cable.id === 'mic') {
      setFeedback({
        type: 'warn',
        text: 'فیشِ سبز خروجیِ صدای هدفون است! میکروفون را باید به درگاهِ صورتی‌رنگ وصل کنی.',
      });
      return;
    }

    // Already occupied?
    if (connected[port.id]) {
      setFeedback({
        type: 'warn',
        text: `این درگاه (${port.title}) قبلاً پر شده است!`,
      });
      return;
    }

    // Valid match?
    if (port.accepts.includes(cable.id)) {
      const nextConnected = { ...connected, [port.id]: cable.id };
      setConnected(nextConnected);
      const remaining = CABLES.filter(
        (c) => !Object.values(nextConnected).includes(c.id)
      );
      setSelectedCableId(remaining[0]?.id || null);
      setFeedback({
        type: 'ok',
        text:
          remaining.length === 0
            ? 'هر هفت کابل سر جای خودشان هستند! حالا می‌توانی یک کابل را جدا کنی و نتیجه را ببینی.'
            : `«${cable.label}» به «${port.title}» وصل شد. برای جدا کردن، دوباره روی کابل بزن.`,
      });
    } else {
      setFeedback({
        type: 'warn',
        text: `«${cable.label}» به درگاهِ «${port.title}» نمی‌خورد! شکلِ فیش و وظیفهٔ درگاه را دوباره بررسی کن.`,
      });
    }
  };

  const resetWorkbench = () => {
    setConnected({});
    setRunning(false);
    setPsuSwitchOn(true);
    setSelectedCableId('monitor');
    setFeedback({
      type: 'info',
      text: 'همهٔ کابل‌ها جدا شدند. از اول شروع کن و هر ۷ کابل را سرِ جای درستشان بزن!',
    });
  };

  const renderPortButton = (port, extraClass = '') => {
    const pluggedId = connected[port.id];
    const pluggedCable = pluggedId
      ? CABLES.find((c) => c.id === pluggedId)
      : null;

    return (
      <button
        key={port.id}
        type="button"
        className={`pw-port-btn ${extraClass} ${pluggedCable ? 'is-plugged' : ''}`}
        style={{
          '--port-tint': pluggedCable
            ? pluggedCable.color
            : port.tint || '#8a7d68',
        }}
        onClick={() => handlePortClick(port)}
        data-port={port.id}
        aria-label={`${port.title}، ${pluggedCable ? pluggedCable.label + ' وصل است' : port.sub}`}
      >
        <PortIcon
          kind={port.kind}
          tint={port.tint}
          plugged={Boolean(pluggedCable)}
        />
        <span className="pw-port-copy">
          <span className="pw-port-title">
            {port.title}
          </span>
          <span className="pw-port-sub">
            {pluggedCable ? `✓ ${pluggedCable.label} وصل است` : port.sub}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div
      className={`pw-lab cable-lab is-challenge-lab ${allConnected || missionSolved ? 'is-solved' : ''}`}
      id="mission-cable-workbench"
    >
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker is-challenge">
            {allConnected || missionSolved ? (
              <CheckCircle2 size={14} aria-hidden="true" />
            ) : (
              <Puzzle size={14} aria-hidden="true" />
            )}
            مأموریت ۴ · پشتِ کیس
          </span>
          <h4 className="pw-lab-title">یک سیم بردار و جای آن را پیدا کن.</h4>
        </div>

        <button type="button" className="pw-ghost-btn" onClick={resetWorkbench}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>شروعِ دوباره</span>
        </button>
      </div>

      <div className="pw-lab-body">
        <div className="pw-workbench-grid">
          {/* Cable Tool Tray */}
          <div className="pw-cable-tray">
            <span className="pw-control-label">
              کابل‌ها · {connectedCableIds.length.toLocaleString('fa-IR')} از ۷ وصل است
            </span>
            <div className="pw-cable-list">
              {CABLES.map((cable) => {
                const isDone = connectedCableIds.includes(cable.id);
                const isSelected = selectedCableId === cable.id;
                return (
                  <button
                    key={cable.id}
                    type="button"
                    data-cable={cable.id}
                    aria-pressed={isSelected}
                    aria-label={`${cable.label}، ${cable.type}، ${isDone ? 'جدا کن' : 'انتخاب کن'}`}
                    className={`pw-cable-item ${isSelected ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}`}
                    style={{ '--cable-color': cable.color }}
                    onClick={() => chooseCable(cable)}
                  >
                    <CablePlug kind={cable.plug} />
                    <span className="cable-item-name"><strong>{cable.label}</strong><small dir="auto">{cable.type}</small></span>
                    <span className="cable-item-state">{isDone
                      ? (cable.id === 'power' || running ? cable.active : 'وصل است')
                      : isSelected ? 'انتخاب شده' : ''}</span>
                    {isDone && <CheckCircle2 size={15} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div role="status" className={`pw-wb-feedback is-${feedback.type}`}>
              {feedback.type === 'warn' ? (
                <AlertTriangle size={16} aria-hidden="true" />
              ) : feedback.type === 'ok' ? (
                <Sparkles size={16} aria-hidden="true" />
              ) : (
                <Cable size={16} aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </div>
            <div className="cable-test">
              <div className="cable-display" data-picture={hasPicture} aria-label={hasPicture ? 'مانیتور تصویر دارد' : 'مانیتور بدون تصویر'}>
                <span className="cable-screen" /><span className="cable-screen-base" />
              </div>
              <div>
                <strong>{hasPicture ? 'تصویر روی مانیتور آمد' : running ? 'کیس روشن است، مانیتور تصویر ندارد' : 'کیس خاموش است'}</strong>
                <button type="button" className="pw-pill-btn cable-power" onClick={togglePower} aria-pressed={running}>
                  <Power size={15} aria-hidden="true" />{running ? 'خاموش کن' : 'دکمهٔ جلوی کیس را بزن'}
                </button>
              </div>
            </div>
          </div>

          {/* Crisp Responsive HTML/CSS Rear Panel Hardware Blueprint */}
          <div className="pw-rear-blueprint">
            <div className="pw-rear-blueprint-bar">
              <span>پشتِ کیس پارسا</span>
              <span className={`pw-post-led ${running ? 'is-ok' : ''}`}>
                {running ? 'روشن' : 'خاموش'}
              </span>
            </div>

            <div className={`pw-rear-chassis ${running ? 'is-powered' : ''}`}>
              {/* Top Zone: Vertical Motherboard I/O Shield + Rear 120mm Exhaust Fan */}
              <div className="pw-chassis-top">
                <div className="pw-chassis-zone pw-io-shield">
                  <div className="pw-zone-hdr">پنلِ مادربرد (H610M)</div>
                  <div className="pw-port-stack">
                    {MB_MAIN_PORTS.map((port) => renderPortButton(port))}
                    <div className="pw-audio-pair">
                      {MB_AUDIO_PORTS.map((port) =>
                        renderPortButton(port, 'is-compact-audio')
                      )}
                    </div>
                  </div>
                </div>

                <div className="pw-rear-fan-bay" aria-hidden="true">
                  <div className={`pw-fan-grille ${running ? 'is-spinning' : ''}`}>
                    <svg viewBox="0 0 88 88" className="pw-fan-svg">
                      <circle cx="44" cy="44" r="40" fill="#0c0805" stroke="currentColor" strokeWidth="2" />
                      <circle cx="44" cy="44" r="29" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
                      <circle cx="44" cy="44" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35" />
                      <g className="pw-fan-blades">
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <path
                            key={deg}
                            d="M 44 44 Q 56 26 46 10 Q 34 14 40 44 Z"
                            fill="currentColor"
                            opacity="0.28"
                            transform={`rotate(${deg} 44 44)`}
                          />
                        ))}
                      </g>
                      <circle cx="44" cy="44" r="11" fill="#18120c" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </div>
                  <span className="pw-fan-caption">فنِ خروجِ هوای گرم</span>
                </div>
              </div>

              {/* Middle Zone: Horizontal GPU Bracket */}
              <div className="pw-chassis-zone pw-gpu-zone">
                <div className="pw-zone-hdr">
                  <span>کارتِ گرافیکِ افقی</span>
                  <span dir="ltr" className="pw-zone-model">GeForce RTX 5060 Ti</span>
                </div>
                {renderPortButton(GPU_PORT, 'is-gpu-port')}
              </div>

              {/* Bottom Zone: Bottom-Mounted PSU Bay */}
              <div className="pw-chassis-zone pw-psu-zone">
                <div className="pw-zone-hdr">
                  <span>پاورِ کفِ کیس</span>
                  <span dir="ltr" className="pw-zone-model">ASRock PRO-850B · 850W</span>
                </div>
                <div className="pw-psu-row">
                  {renderPortButton(PSU_PORT, 'is-psu-port')}
                  <button type="button" className={`pw-psu-rocker ${psuSwitchOn ? 'is-on' : ''}`}
                    onClick={togglePsu} aria-pressed={psuSwitchOn} aria-label="کلید منبع تغذیه">
                    <Power size={14} aria-hidden="true" />
                    <span>{psuSwitchOn ? 'کلید روی ۱' : 'کلید روی ۰'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
