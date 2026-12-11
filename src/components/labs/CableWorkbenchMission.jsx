import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Cable,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Puzzle,
  Sparkles,
  Power,
  Monitor,
  Router,
} from 'lucide-react';
import CablePlug, { SeatedPlug } from './CablePlug';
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

function usbPair(ids, location, blue = false) {
  const color = blue ? 'آبی' : 'مشکی';
  return ids.map((id, i) => ({
    id, title: `USB ${color} ${location}، درگاه ${i === 0 ? 'بالایی' : 'پایینی'}`,
    sub: 'برای ماوس یا صفحه‌کلید', kind: blue ? 'usb3' : 'usb2',
    tint: blue ? '#38bdf8' : undefined, accepts: ['keyboard', 'mouse'],
  }));
}
const topUsb = usbPair(['usb_kb', 'usb_top2'], 'بالای پنل');
const blueUsb = usbPair(['usb_mouse', 'usb_blue2'], 'وسط پنل', true);
const lowerUsb = usbPair(['usb_lower1', 'usb_lower2'], 'کنار شبکه');
const onboardHDMI = {
  id: 'mb_hdmi_trap', title: 'HDMI مادربرد', sub: 'خروجیِ تصویرِ بُردِ اصلی', kind: 'hdmi', accepts: [],
  mismatch: 'کابل جا رفت، ولی پردازندهٔ پارسا تصویر نمی‌سازد. کابل را به HDMI کارت گرافیک ببر تا تصویر برسد.',
};
const networkPort = {
  id: 'lan_rj45', title: 'شبکه', sub: 'RJ-45', kind: 'lan', tint: '#a78bfa', accepts: ['ethernet'],
};

const MB_AUDIO_PORTS = [
  {
    id: 'audio_pink',
    title: 'فیشِ صورتی',
    sub: 'میکروفون',
    kind: 'jack',
    tint: '#f472b6',
    accepts: ['mic'],
    mismatch: 'این سوراخ صدای میکروفون را می‌گیرد. فیش هدفون را به سوراخ سبز ببر تا صدای بازی را بشنوی.',
  },
  {
    id: 'audio_green',
    title: 'فیشِ سبز',
    sub: 'خروجیِ صدا',
    kind: 'jack',
    tint: '#4ade80',
    accepts: ['headphone'],
    mismatch: 'این سوراخ صدا را بیرون می‌فرستد. فیش میکروفون را به سوراخ صورتی ببر تا صدایت وارد کامپیوتر شود.',
  },
  {
    id: 'audio_blue', title: 'فیش آبی', sub: 'ورودی دستگاه صوتی',
    kind: 'jack', tint: '#71bff1', accepts: [],
    mismatch: 'سوراخ آبی صدای دستگاه پخش را می‌گیرد. جای هدفون سبز است و جای میکروفون صورتی است.',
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

const displayPorts = ['gpu_dp', 'gpu_dp2', 'gpu_dp3'].map((id, i) => ({
  id, title: `دیسپلی‌پورت ${(i + 1).toLocaleString('fa-IR')}`, sub: 'یک گوشه‌ی مورب', kind: 'dp', accepts: [],
}));
const gpuPorts = [displayPorts[0], GPU_PORT, displayPorts[1], displayPorts[2]];

const PSU_PORT = {
  id: 'psu_iec',
  title: 'ورودیِ سه‌شاخه برق (IEC)',
  sub: 'جای کابل برقِ کیس',
  kind: 'iec',
  tint: '#e07a5f',
  accepts: ['power'],
};

const allPorts = [...topUsb, onboardHDMI, ...blueUsb, ...lowerUsb, networkPort, ...MB_AUDIO_PORTS, ...gpuPorts, PSU_PORT];
const portsById = Object.fromEntries(allPorts.map(port => [port.id, port]));

function correctCables(connections) {
  return Object.entries(connections)
    .filter(([id, cable]) => portsById[id].accepts.includes(cable))
    .map(([, cable]) => cable);
}

function cableHint(cable) {
  return `کابل «${cable.label}» را در دست داری. شکل سرِ آن را با درگاه‌های پشت کیس مقایسه کن.`;
}

const sessionKey = 'parsa-cable-workbench-v1';

function loadWorkbench() {
  const fresh = { connected: {}, selectedCableId: 'monitor', psuSwitchOn: true, running: false };
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    if (!saved?.connected || typeof saved.connected !== 'object') return fresh;
    const connected = {};
    const used = new Set();
    for (const [id, cableId] of Object.entries(saved.connected)) {
      const port = portsById[id];
      const cable = CABLES.find(item => item.id === cableId);
      if (!port?.accepts || !cable || used.has(cableId)) continue;
      if (!port.accepts.includes(cableId) && !(port.mismatch && port.kind === cable.plug)) continue;
      connected[id] = cableId;
      used.add(cableId);
    }
    const correct = correctCables(connected);
    const pending = CABLES.filter(cable => !correct.includes(cable.id));
    const selectedCableId = pending.find(cable => cable.id === saved.selectedCableId)?.id ?? pending[0]?.id ?? null;
    const psuSwitchOn = saved.psuSwitchOn !== false;
    return { connected, selectedCableId, psuSwitchOn, running: saved.running === true && psuSwitchOn && Boolean(connected.psu_iec) };
  } catch {
    return fresh;
  }
}

function PortIcon({ kind, tint }) {
  const stroke = tint || '#c6bba5';
  const fillInner = '#0b0805';

  if (kind === 'usb2' || kind === 'usb3') {
    const tongue = kind === 'usb3' ? '#38bdf8' : '#78716c';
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

  if (kind === 'dp') {
    return (
      <svg viewBox="0 0 32 16" className="pw-port-icon" aria-hidden="true">
        <path d="M2 2h28v8l-5 4H2z" fill={fillInner} stroke={stroke} strokeWidth="1.6" />
        <path d="M6 8h19" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (kind === 'lan') {
    return (
      <svg viewBox="0 0 28 24" className="pw-port-icon is-sq" aria-hidden="true">
        <rect x="2" y="2" width="24" height="20" rx="2.5" fill={fillInner} stroke={stroke} strokeWidth="1.6" />
        <path d="M 8 18 L 8 11 L 11 11 L 11 8 L 17 8 L 17 11 L 20 11 L 20 18 Z" fill="none" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }

  if (kind === 'jack') {
    return (
      <svg viewBox="0 0 22 22" className="pw-port-icon is-round" aria-hidden="true">
        <circle cx="11" cy="11" r="8.5" fill={fillInner} stroke={stroke} strokeWidth="2.4" />
        <circle cx="11" cy="11" r="3.6" fill="#050403" stroke={stroke} strokeWidth="1" />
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
  const [initial] = useState(loadWorkbench);
  const [selectedCableId, setSelectedCableId] = useState(initial.selectedCableId);
  const [connected, setConnected] = useState(initial.connected); // portId -> cableId
  const [psuSwitchOn, setPsuSwitchOn] = useState(initial.psuSwitchOn);
  const [running, setRunning] = useState(initial.running);
  const [packet, setPacket] = useState('idle');
  const response = useRef(null);
  const [feedback, setFeedback] = useState(() => {
    const selected = CABLES.find(cable => cable.id === initial.selectedCableId);
    if (!selected) return { type: 'ok', text: 'هر هفت کابل درست وصل‌اند. می‌توانی تصویر مانیتور و راه شبکه را امتحان کنی.' };
    const socket = Object.keys(initial.connected).find(id => initial.connected[id] === selected.id);
    if (socket) return { type: 'warn', text: portsById[socket].mismatch };
    return { type: 'info', text: cableHint(selected) };
  });

  const connectedCableIds = Object.values(connected);
  const correctlyConnected = correctCables(connected);
  const allConnected = correctlyConnected.length === CABLES.length;
  const powerPlugged = Boolean(connected.psu_iec);

  const hasPicture = running && Boolean(connected.gpu_hdmi);
  const linkUp = running && connected.lan_rj45 === 'ethernet';
  const transferring = packet === 'outbound' || packet === 'inbound';

  useLayoutEffect(() => {
    if (feedback.socket) response.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }, [feedback]);

  useEffect(() => {
    if (!linkUp) {
      setPacket('idle');
      return;
    }
    if (packet !== 'outbound' && packet !== 'inbound') return;
    const timer = window.setTimeout(() => setPacket(packet === 'outbound' ? 'inbound' : 'received'), 800);
    return () => window.clearTimeout(timer);
  }, [linkUp, packet]);

  function testNetwork() {
    if (!linkUp) {
      setFeedback({ type: 'warn', text: !connected.lan_rj45
        ? 'پیام راهی تا روتر ندارد. کابل شبکه را به درگاه شبکه وصل کن.'
        : 'کابل شبکه وصل است. اول کیس را روشن کن تا بتواند پیام بفرستد.' });
      return;
    }
    if (!transferring) setPacket('outbound');
  }

  useEffect(() => {
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify({ connected, selectedCableId, psuSwitchOn, running }));
    } catch {
      // Private browsing can disable storage; the board still works in memory.
    }
  }, [connected, selectedCableId, psuSwitchOn, running]);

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
      : connected.gpu_hdmi ? 'کامپیوتر روشن شد. کارت گرافیک تصویر را به نمایشگر فرستاد.'
      : 'کامپیوتر روشن شد. برای دیدن تصویر، کابل مانیتور را به HDMI کارت گرافیک وصل کن.' });
  }

  function chooseCable(cable, socket) {
    const port = Object.keys(connected).find((id) => connected[id] === cable.id);
    setSelectedCableId(cable.id);
    if (!port) {
      setFeedback({ type: 'info', text: cableHint(cable) });
      return;
    }
    const remaining = { ...connected };
    delete remaining[port];
    setConnected(remaining);
    if (cable.id === 'power') setRunning(false);
    setFeedback({ type: 'info', socket, text: cable.id === 'power' && running
      ? 'برق قطع شد و کامپیوتر خاموش شد.'
      : `کابل «${cable.label}» جدا شد. می‌توانی دوباره وصلش کنی.` });
  }

  function togglePsu() {
    setPsuSwitchOn(!psuSwitchOn);
    if (psuSwitchOn) setRunning(false);
    setFeedback({ type: 'info', socket: PSU_PORT.id, text: psuSwitchOn
      ? 'کلید پشت کیس روی ۰ است. برق به قطعه‌ها نمی‌رسد.'
      : 'کلید پشت کیس روی ۱ است. برای روشن شدن، کابل برق و دکمهٔ جلوی کیس را امتحان کن.' });
  }

  useEffect(() => {
    if (allConnected && !missionSolved) {
      onMissionComplete?.('mission-cable-workbench');
    }
  }, [allConnected, missionSolved, onMissionComplete]);

  const handlePortClick = (port) => {
    const respond = (type, text) => setFeedback({ type, text, socket: port.id });
    const occupant = CABLES.find(item => item.id === connected[port.id]);
    if (occupant && (!selectedCableId || occupant.id === selectedCableId)) {
      chooseCable(occupant, port.id);
      return;
    }
    if (occupant) {
      respond('warn', `«${occupant.label}» این‌جا وصل است. برای خالی کردن این درگاه، کابلش را در فهرست بزن.`);
      return;
    }
    const cable = CABLES.find(item => item.id === selectedCableId);
    if (!cable) {
      respond('info', 'این درگاه خالی است. برای جدا کردن یک کابل، سرِ وصل‌شده‌اش یا نامش را بزن.');
      return;
    }

    const correct = port.accepts.includes(cable.id);
    const fitsWrongSocket = port.kind === cable.plug && Boolean(port.mismatch);
    if (!correct && !fitsWrongSocket) {
      const hint = port.kind === 'dp' && cable.id === 'monitor'
        ? 'سر HDMI دو گوشهٔ مورب دارد. اینجا دیسپلی‌پورت است و فقط یک گوشهٔ مورب دارد.'
        : `سرِ «${cable.label}» به «${port.title}» نمی‌خورد. یک درگاه هم‌شکل پیدا کن.`;
      respond('warn', hint);
      return;
    }

    const next = { ...connected };
    const previous = Object.keys(next).find(id => next[id] === cable.id);
    if (previous) delete next[previous];
    next[port.id] = cable.id;
    setConnected(next);

    if (!correct) {
      respond('warn', port.mismatch);
      return;
    }
    const working = correctCables(next);
    const nextCable = CABLES.find(item => !working.includes(item.id));
    setSelectedCableId(nextCable?.id ?? null);
    respond('ok', nextCable
      ? `«${cable.label}» به «${port.title}» وصل شد. حالا جای «${nextCable.label}» را پیدا کن.`
      : 'هر هفت کابل درست وصل شدند! سرِ یکی از کابل‌ها را روی کیس بزن تا جدا شود. ببین چه چیزی عوض می‌شود.');

  };

  const resetWorkbench = () => {
    setConnected({});
    setPacket('idle');
    setRunning(false);
    setPsuSwitchOn(true);
    setSelectedCableId('monitor');
    setFeedback({
      type: 'info',
      text: 'همهٔ کابل‌ها جدا شدند. از اول شروع کن و هر ۷ کابل را سرِ جای درستشان بزن!',
    });
  };

  const renderPortButton = (port, extraClass = '', compactLabel) => {
    const pluggedId = connected[port.id];
    const pluggedCable = pluggedId
      ? CABLES.find((c) => c.id === pluggedId)
      : null;

    const fit = !pluggedCable ? 'empty' : port.accepts.includes(pluggedId) ? 'correct' : 'wrong';
    const connectionText = pluggedCable && (fit === 'correct'
      ? `${pluggedCable.label} وصل است` : `${pluggedCable.label} · جای اشتباه`);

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
        title={port.title}
        data-fit={fit}
        aria-label={`${port.title}، ${connectionText || port.sub}${pluggedCable && (!selectedCableId || pluggedCable.id === selectedCableId) ? '، برای جدا کردن بزن' : ''}`}
      >
        <span className="cable-port-art" data-seated={Boolean(pluggedCable)}>
          {pluggedCable
            ? <SeatedPlug kind={pluggedCable.plug} color={pluggedCable.color} socketColor={port.tint} />
            : <PortIcon kind={port.kind} tint={port.tint} />}
          {port.kind === 'lan' && <span className="cable-network-lamps" aria-hidden="true">
            <i data-lit={linkUp} /><i data-lit={linkUp && transferring} />
          </span>}
        </span>
        <span className="pw-port-copy">
          <span className="pw-port-title">
            {compactLabel || port.title}
          </span>
          {(connectionText || !compactLabel) && <span className="pw-port-sub">
            {connectionText || port.sub}
          </span>}
        </span>
      </button>
    );
  };

  const renderUsbPair = (ports, label) => (
    <div className="cable-usb-bank" role="group" aria-label={label}>
      <div className="cable-usb-stack">{ports.map(port => renderPortButton(port, 'cable-usb-socket', 'USB'))}</div>
      <span>{label}</span>
    </div>
  );

  const FeedbackIcon = feedback.type === 'warn' ? AlertTriangle : feedback.type === 'ok' ? Sparkles : Cable;
  const feedbackBox = <div ref={response} className={`pw-wb-feedback is-${feedback.type}`}>
    <FeedbackIcon size={16} aria-hidden="true" /><span>{feedback.text}</span>
  </div>;
  const feedbackAt = (...ports) => ports.some(port => port.id === feedback.socket) ? feedbackBox : null;

  return (
    <div
      className={`pw-lab cable-lab is-challenge-lab ${allConnected ? 'is-solved' : ''}`}
      id="mission-cable-workbench"
    >
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker is-challenge">
            {allConnected ? (
              <CheckCircle2 size={14} aria-hidden="true" />
            ) : (
              <Puzzle size={14} aria-hidden="true" />
            )}
            مأموریت ۴ · پشتِ کیس
            {missionSolved && !allConnected && <small>نشان این مأموریت را داری</small>}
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
              {correctlyConnected.length.toLocaleString('fa-IR')} از ۷ کابل درست وصل شده
            </span>
            <div className="pw-cable-list">
              {CABLES.map((cable) => {
                const isDone = correctlyConnected.includes(cable.id);
                const misplaced = !isDone && connectedCableIds.includes(cable.id);
                const isSelected = selectedCableId === cable.id;
                return (
                  <button
                    key={cable.id}
                    type="button"
                    data-cable={cable.id}
                    aria-pressed={isSelected}
                    aria-label={`${cable.label}، ${cable.type}، ${isDone || misplaced ? 'جدا کن' : 'انتخاب کن'}`}
                    className={`pw-cable-item ${isSelected ? 'is-selected' : ''} ${isDone ? 'is-done' : ''}`}
                    style={{ '--cable-color': cable.color }}
                    onClick={() => chooseCable(cable)}
                  >
                    <CablePlug kind={cable.plug} />
                    <span className="cable-item-name"><strong>{cable.label}</strong><small dir="auto">{cable.type}</small></span>
                    <span className="cable-item-state">{isDone
                      ? (running || (cable.id === 'power' && psuSwitchOn) ? cable.active : 'وصل است')
                      : misplaced ? 'جایش را عوض کن' : isSelected ? 'انتخاب شده' : ''}</span>
                    {misplaced && <AlertTriangle size={15} aria-hidden="true" />}
                    {isDone && <CheckCircle2 size={15} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div role="status" className={feedback.socket ? 'sr-only' : undefined}>
              {feedback.socket ? feedback.text : feedbackBox}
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
            <div className="cable-network-test" data-link={linkUp}>
              <div className="cable-network-path" data-phase={linkUp ? packet : 'idle'} aria-hidden="true">
                <span><Monitor size={22} />کیس</span>
                <i><b /></i>
                <span><Router size={22} />روتر</span>
              </div>
              <span role="status">{!linkUp ? 'راه پیام بسته است.' : packet === 'outbound' ? 'پیام از کیس به روتر می‌رود.'
                : packet === 'inbound' ? 'پاسخ از روتر برمی‌گردد.' : packet === 'received' ? 'پاسخ رسید! کیس و روتر با هم حرف زدند.'
                : 'راه شبکه باز است. یک پیام امتحانی بفرست.'}</span>
              <button type="button" className="pw-pill-btn" aria-disabled={transferring || undefined} onClick={testNetwork}>فرستادن پیام به روتر</button>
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
                    {renderUsbPair(topUsb, 'دو USB مشکی')}
                    {feedbackAt(...topUsb)}
                    {renderPortButton(onboardHDMI)}
                    {feedbackAt(onboardHDMI)}
                    {renderUsbPair(blueUsb, 'دو USB آبی')}
                    {feedbackAt(...blueUsb)}
                    <div className="cable-network-row">
                      {renderUsbPair(lowerUsb, 'دو USB مشکی')}
                      {renderPortButton(networkPort)}
                    </div>
                    {feedbackAt(...lowerUsb, networkPort)}
                    <div className="pw-audio-pair">
                      {MB_AUDIO_PORTS.map((port) =>
                        renderPortButton(port, 'is-compact-audio')
                      )}
                    </div>
                    {feedbackAt(...MB_AUDIO_PORTS)}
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
                <div className="cable-gpu-ports">
                  {gpuPorts.map(port => renderPortButton(port, 'cable-gpu-socket', port.kind === 'dp' ? 'DP' : 'HDMI'))}
                </div>
                {feedbackAt(...gpuPorts)}
              </div>

              {/* Bottom Zone: Bottom-Mounted PSU Bay */}
              <div className="pw-chassis-zone pw-psu-zone">
                <div className="pw-zone-hdr">
                  <span>پاورِ کفِ کیس</span>
                  <span dir="ltr" className="pw-zone-model">ASRock PRO-850B · 850W</span>
                </div>
                <div className="pw-psu-row">
                  <span className="cable-psu-grille" aria-hidden="true" />
                  <div className="cable-ac-controls">
                    <button type="button" className={`pw-psu-rocker ${psuSwitchOn ? 'is-on' : ''}`}
                      onClick={togglePsu} aria-pressed={psuSwitchOn} aria-label="کلید منبع تغذیه">
                      <Power size={14} aria-hidden="true" />
                      <span>{psuSwitchOn ? 'کلید روی ۱' : 'کلید روی ۰'}</span>
                    </button>
                    {renderPortButton(PSU_PORT, 'is-psu-port')}
                  </div>
                </div>
                {feedbackAt(PSU_PORT)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
