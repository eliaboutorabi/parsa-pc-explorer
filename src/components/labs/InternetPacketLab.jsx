import React, { useEffect, useState } from 'react';
import { Globe, Send } from 'lucide-react';
import PartPhotos from '../PartPhotos';
import CenteredSelect from '../CenteredSelect';
import { routeGroups } from '../../data/messageRoutes';
import './messageRoutes.css';

const HOP = 8;
const STAGGER = 4;
const RETRY_WAIT = 4;
const fa = (n) => n.toLocaleString('fa-IR');

function pieces(text) {
  const letters = Array.from(text.trim() || 'سلام پارسا!');
  const size = Math.max(2, Math.ceil(letters.length / 4));
  const result = [];
  for (let i = 0; i < letters.length; i += size) result.push(letters.slice(i, i + size).join(''));
  return result;
}

function packetAt(tick, index, retry, distance) {
  let elapsed = tick - index * STAGGER;
  if (elapsed < 0) return { progress: 0, status: 'queued' };
  const half = Math.floor(distance / 2);
  if (retry && elapsed >= half) {
    if (elapsed < half + RETRY_WAIT) return { progress: half / distance, status: 'dropped' };
    elapsed -= half + RETRY_WAIT;
    if (elapsed < distance) return { progress: elapsed / distance, status: 'retransmitting' };
  }
  return elapsed < distance
    ? { progress: elapsed / distance, status: 'flying' }
    : { progress: 1, status: 'arrived' };
}

function RouteMap({ route, packets }) {
  const count = route.stops.length;
  const points = route.stops.map((_, i) => {
    const middle = i > 0 && i < count - 1;
    let y = 60;
    if (route.scene === 'space') y = i === 1 ? 23 : 84;
    else if (route.scene === 'sea' || route.scene === 'mixed')
      y = route.stops[i][0] === '🌊' ? 88 : 51;
    else if (middle && route.scene === 'radio') y = 29;
    return { x: 600 - ((i + 0.5) * 600) / count, y };
  });
  const wave = route.scene === 'sea' || route.scene === 'mixed';
  return (
    <div className={'route-map map-' + route.scene}>
      <svg viewBox="0 0 600 116" aria-hidden="true">
        {wave && (
          <path
            d="M0 72 Q50 60 100 72 T200 72 T300 72 T400 72 T500 72 T600 72 V116 H0Z"
            fill="#3990a5"
          />
        )}
        {route.scene === 'radio' && (
          <path d="M0 116 160 79 205 98 334 42 408 86 455 60 600 107V116Z" fill="#a1bea5" />
        )}
        {route.scene === 'space' && (
          <g fill="#ffe3a2">
            {[32, 97, 167, 235, 310, 389, 478, 538].map((x, i) => (
              <circle key={x} cx={x} cy={10 + ((i * 17) % 43)} r="2" />
            ))}
          </g>
        )}
        <polyline
          points={points.map((p) => p.x + ',' + p.y).join(' ')}
          fill="none"
          stroke={route.scene === 'space' ? '#eedb97' : '#427478'}
          strokeWidth="4"
          strokeDasharray="5 4"
        />
        {route.stops.map(([icon, label], i) => (
          <g key={i} transform={`translate(${points[i].x} ${points[i].y})`}>
            <circle r="19" fill="#fff6df" stroke="#9a927b" strokeWidth="1.5" />
            <text textAnchor="middle" y="7" fontSize="22">
              {icon}
            </text>
          </g>
        ))}
        {packets.map(({ progress, status }, i) => {
          if (status === 'queued' || status === 'arrived') return null;
          const f = progress * (count - 1),
            leg = Math.min(count - 2, Math.floor(f)),
            fraction = f - leg;
          const a = points[leg],
            b = points[leg + 1];
          return (
            <g
              key={i}
              transform={`translate(${a.x + (b.x - a.x) * fraction} ${a.y + (b.y - a.y) * fraction - 15})`}
            >
              <rect
                x="-10"
                y="-10"
                width="20"
                height="17"
                rx="5"
                fill={status === 'dropped' ? '#b34251' : '#493654'}
              />
              <text textAnchor="middle" y="3" fill="white" fontSize="13">
                {fa(i + 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="route-stops" style={{ gridTemplateColumns: `repeat(${count},minmax(0,1fr))` }}>
        {route.stops.map(([, label], i) => (
          <li key={i}>{label}</li>
        ))}
      </ol>
    </div>
  );
}

const states = {
  queued: 'منتظر',
  flying: 'در راه',
  dropped: 'نرسید',
  retransmitting: 'ارسال دوباره',
  arrived: 'رسید',
};

function Trip({ route, message, setMessage }) {
  const [chunks, setChunks] = useState([]);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [retry, setRetry] = useState(false);
  const distance = (route.stops.length - 1) * HOP;
  const lostIndex = Math.min(1, chunks.length - 1);
  const finish = chunks.length
    ? Math.max(
        ...chunks.map(
          (_, i) =>
            i * STAGGER +
            distance +
            (retry && i === lostIndex ? Math.floor(distance / 2) + RETRY_WAIT : 0),
        ),
      )
    : 0;
  const active = tick < finish;
  const packets = chunks.map((chunk, i) => ({
    chunk,
    ...packetAt(tick, i, retry && i === lostIndex, distance),
  }));
  useEffect(() => {
    if (!active || paused) return;
    const timer = setInterval(() => setTick((t) => Math.min(t + 1, finish)), 150);
    return () => clearInterval(timer);
  }, [active, paused, finish]);
  function send() {
    setChunks(pieces(message));
    setTick(0);
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  return (
    <>
      <h4 className="route-title">{route.name}</h4>
      <p className="pw-lab-intro">{route.story}</p>
      <RouteMap route={route} packets={packets} />
      <div className="pw-net-bar">
        <input
          className="pw-text-input pw-net-input"
          value={message}
          maxLength={32}
          aria-label="پیام برای فرستادن"
          onChange={(e) => setMessage(e.target.value)}
          placeholder="سلام دوست من"
        />
        <button className="pw-primary-btn" type="button" onClick={send} disabled={active}>
          <Send size={15} /> {chunks.length && !active ? 'دوباره بفرست' : 'پیام را بفرست'}
        </button>
      </div>
      <div className="route-playback">
        {active && (
          <>
            <button type="button" className="pw-ghost-btn" onClick={() => setPaused((v) => !v)}>
              {paused ? 'ادامه‌ی سفر' : 'مکث'}
            </button>
            {paused && (
              <button
                type="button"
                className="pw-ghost-btn"
                onClick={() => setTick((t) => Math.min(t + HOP, finish))}
              >
                یک قدم جلو
              </button>
            )}
          </>
        )}
        <label>
          <input
            type="checkbox"
            checked={retry}
            disabled={active}
            onChange={(e) => {
              setRetry(e.target.checked);
              setChunks([]);
              setTick(0);
            }}
          />{' '}
          امتحان کن اگر یک تکه نرسد
        </label>
      </div>
      {chunks.length > 0 && (
        <div className="pw-net-packets">
          <div className="pw-packet-chips">
            {packets.map((p, i) => (
              <div key={i} className={'pw-packet-chip is-' + p.status}>
                <strong>{fa(i + 1)}</strong>
                <bdi>{p.chunk}</bdi>
                <span>{states[p.status]}</span>
              </div>
            ))}
          </div>
          {!active && (
            <div className="pw-net-arrived" role="status">
              پیام در مقصد کامل شد: <strong>«{chunks.join('')}»</strong>
            </div>
          )}
        </div>
      )}
      <PartPhotos items={route.photos} />
    </>
  );
}

export default function InternetPacketLab() {
  const [routeId, setRouteId] = useState('wifi');
  const [message, setMessage] = useState('سلام پارسا!');
  const group = routeGroups.find((g) => g.routes.some((r) => r.id === routeId));
  const route = group.routes.find((r) => r.id === routeId);
  return (
    <div className="pw-lab message-route-lab" id="message-routes">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Globe size={14} aria-hidden="true" /> سفر یک پیام
          </span>
          <h4 className="pw-lab-title">«سلام» از چه راهی برسد؟</h4>
        </div>
      </div>
      <div className="pw-lab-body">
        <div className="route-groups" role="group" aria-label="کجای سفر را ببینیم؟">
          {routeGroups.map((g) => (
            <button
              key={g.id}
              className="pw-seg-tab"
              type="button"
              aria-pressed={g.id === group.id}
              onClick={() => {
                if (g.id !== group.id) setRouteId(g.routes[0].id);
              }}
            >
              {g.title}
            </button>
          ))}
        </div>
        <label className="route-picker">
          یک راه انتخاب کن{' '}
          <CenteredSelect value={routeId} onChange={(e) => setRouteId(e.target.value)}>
            {group.routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </CenteredSelect>
        </label>
        <Trip key={routeId} route={route} message={message} setMessage={setMessage} />
        <details className="route-note">
          <summary>چرا زمان رسیدن پیام فرق می‌کند؟</summary>
          <p>
            بسته‌ها را در بازی آهسته می‌بینی تا بتوانی دنبالشان کنی. در دنیای واقعی، بلندی راه،
            شلوغی شبکه و دستگاه‌های بین راه روی زمان رسیدن اثر می‌گذارند. «پینگ» زمان رفتن یک پیام
            آزمایشی و برگشتن جوابش است.
          </p>
          <p>
            برای دیدن یک نمونه از رساندن مطمئن پیام، گزینه‌ی «اگر یک تکه نرسد» را روشن کن. این بار
            یکی از تکه‌ها در راه گم می‌شود. فرستنده دوباره آن را می‌فرستد تا نوشته کامل برسد.
          </p>
        </details>
      </div>
    </div>
  );
}
