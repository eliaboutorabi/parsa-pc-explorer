import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, CirclePause, Clock3, Globe, MapPinned, Play, RotateCcw, Send, StepForward } from 'lucide-react';
import PartPhotos from '../PartPhotos';
import CenteredSelect from '../CenteredSelect';
import { messageRouteAnchor, messageRoutes, routeGroups } from '../../data/messageRoutes';
import MessageRouteMap from './MessageRouteMap';
import './messageRoutes.css';

const HOP = 8;
const STAGGER = 4;
const RETRY_WAIT = 4;
const fa = (n) => n.toLocaleString('fa-IR');

const splitter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('fa', { granularity: 'grapheme' })
  : null;

function pieces(text) {
  const letters = splitter ? Array.from(splitter.segment(text.trim()), ({ segment }) => segment) : Array.from(text.trim());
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

function arrivalTime(index, lostIndex, distance) {
  const retryTicks = index === lostIndex ? Math.floor(distance / 2) + RETRY_WAIT : 0;
  return index * STAGGER + distance + retryTicks;
}

const states = {
  queued: 'منتظر',
  flying: 'در راه',
  dropped: 'نرسید',
  retransmitting: 'ارسال دوباره',
  arrived: 'رسید',
};

function eventAt(tick, index, lostIndex, distance) {
  const previous = packetAt(tick - 1, index, index === lostIndex, distance);
  const current = packetAt(tick, index, index === lostIndex, distance);
  const reachedStation = previous.progress !== current.progress && Math.round(current.progress * distance) % HOP === 0;
  return previous.status !== current.status || reachedStation ? current : null;
}

function nextEvent(tick, finish, chunks, lostIndex, distance) {
  for (let t = tick + 1; t < finish; t++) {
    if (chunks.some((_, i) => eventAt(t, i, lostIndex, distance))) return t;
  }
  return finish;
}

function describeEvent(packet, index, stops) {
  if (!packet) return '';
  const piece = `تکه‌ی ${fa(index + 1)}`;
  if (packet.status === 'dropped') return `${piece} در راه گم شد.`;
  if (packet.progress === 0) {
    const again = packet.status === 'retransmitting' ? 'دوباره ' : '';
    return `${piece} ${again}از «${stops[0][1]}» راه افتاد.`;
  }
  const stop = Math.round(packet.progress * (stops.length - 1));
  return `${piece} به «${stops[stop][1]}» رسید.`;
}

function Trip({ route, message, setMessage, tryLoss, setTryLoss, lastDelivery }) {
  const [chunks, setChunks] = useState([]);
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [comparison, setComparison] = useState(null);
  const statusRef = useRef(null);
  const playbackHadFocus = useRef(false);
  const [lostIndex, setLostIndex] = useState(-1);
  const distance = (route.stops.length - 1) * HOP;
  const finish = chunks.reduce((last, _, i) => Math.max(last, arrivalTime(i, lostIndex, distance)), 0);
  const started = chunks.length > 0;
  const active = tick < finish;
  const isTag = route.id === 'nfc';
  const packets = chunks.map((chunk, i) => ({ chunk, ...packetAt(tick, i, i === lostIndex, distance) }));
  const arrivals = packets.map((_, i) => i).filter(i => packets[i].status === 'arrived')
    .sort((a, b) => arrivalTime(a, lostIndex, distance) - arrivalTime(b, lostIndex, distance));
  const lostStatus = packets[lostIndex]?.status;

  useEffect(() => {
    if (!started || active) return;
    lastDelivery.current = { route, message: chunks.join(''), retried: lostIndex >= 0, steps: finish };
  }, [started, active, lastDelivery, chunks, lostIndex, finish, route]);

  useEffect(() => {
    if (!active || paused) return;
    const timer = setInterval(() => setTick(t => Math.min(t + 1, finish)), 150);
    const pause = () => setPaused(true);
    const visibility = () => { if (document.hidden) pause(); };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionChanged = event => { if (event.matches) pause(); };
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      if (!visible.size) pause();
    });
    const lab = statusRef.current.closest('.message-route-lab');
    for (const area of lab.querySelectorAll('.route-map, .route-console, .route-receipt')) observer.observe(area);
    motion.addEventListener('change', motionChanged);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', pause);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      motion.removeEventListener('change', motionChanged);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', pause);
    };
  }, [active, paused, finish]);

  useEffect(() => {
    if (started && !active && playbackHadFocus.current && document.activeElement === document.body) {
      statusRef.current?.focus({ preventScroll: true });
    }
    if (!active) playbackHadFocus.current = false;
  }, [started, active]);

  function send(event) {
    event.preventDefault();
    if (!message.trim()) return;
    const next = pieces(message);
    const previous = lastDelivery.current;
    setComparison(previous && previous.route.id !== route.id && previous.message === next.join('') &&
      previous.retried === tryLoss ? previous : null);
    setChunks(next);
    setLostIndex(tryLoss ? Math.min(1, next.length - 1) : -1);
    setTick(0);
    setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  let status = '';
  if (started) {
    if (!active) status = `پیام رسید! در «${route.stops.at(-1)[1]}» نوشته‌ی «${chunks.join('')}» دوباره کامل شد.`;
    else if (lostStatus === 'dropped') status = `تکه‌ی ${fa(lostIndex + 1)} در راه گم شد.`;
    else if (lostStatus === 'retransmitting') status = `فرستنده تکه‌ی ${fa(lostIndex + 1)} را دوباره فرستاد.`;
    else status = `${fa(arrivals.length)} از ${fa(chunks.length)} تکه به مقصد رسیده است.`;
    if (active && paused) {
      const events = chunks.map((_, i) => describeEvent(eventAt(tick, i, lostIndex, distance), i, route.stops));
      status = events.filter(Boolean).join(' ') || status;
    }
  }

  return (
    <>
      <div className="route-story">
        <h5>{route.name}</h5>
        <p>{route.story}</p>
      </div>
      <MessageRouteMap route={route} packets={packets} />
      <form className="route-console" onSubmit={send}>
        <label htmlFor="route-message">{isTag ? 'نوشته‌ی روی برچسب' : 'پیام پارسا'}</label>
        <div className="route-compose">
          <input id="route-message" className="pw-text-input" value={message} maxLength={32}
            dir="auto" onChange={e => setMessage(e.target.value)} placeholder="سلام دوست من" />
          <button className="pw-primary-btn" type="submit" disabled={!message.trim()}>
            {started ? <RotateCcw size={16} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
            {isTag ? (started ? 'دوباره بخوان' : 'برچسب را بخوان') : (started ? 'دوباره بفرست' : 'پیام را بفرست')}
          </button>
        </div>
        <label className="route-loss-option">
          <input type="checkbox" checked={tryLoss} onChange={e => setTryLoss(e.target.checked)} />
          در سفر بعد یک تکه گم شود
        </label>
      </form>

      <div className={`route-receipt${started ? ' has-trip' : ''}`}>
        {started && (
          <>
            <div className="route-delivery-bar">
              <h6><CheckCheck size={16} aria-hidden="true" /> روی دستگاه گیرنده</h6>
              <span className="route-clock"><Clock3 size={15} aria-hidden="true" />زمانِ بازی · {fa(tick)} گام</span>
              {active && <div className="route-playback"
                onFocus={() => { playbackHadFocus.current = true; }}
                onBlur={event => {
                  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) playbackHadFocus.current = false;
                }}>
                <button type="button" className="pw-ghost-btn" onClick={() => setPaused(v => !v)}>
                  {paused ? <Play size={14} aria-hidden="true" /> : <CirclePause size={14} aria-hidden="true" />}
                  {paused ? 'ادامه' : 'مکث'}
                </button>
                {paused && <button type="button" className="pw-ghost-btn"
                  onClick={() => setTick(t => nextEvent(t, finish, chunks, lostIndex, distance))}>
                  <StepForward size={14} aria-hidden="true" /> گام بعدی
                </button>}
              </div>}
            </div>
            <p className="route-slot-hint">در این بازی رد شدن از هر خطِ نقشه ۸ گام طول می‌کشد. هر تکه که برسد، در خانه‌ی هم‌شماره‌اش می‌نشیند.{active && paused && ' «گام بعدی» ساعت را تا اتفاق بعدی جلو می‌برد.'}</p>
            <ol className="pw-packet-chips" aria-label="خانه‌های شماره‌دار پیام">
              {packets.map((p, i) => (
                <li key={i} className={`pw-packet-chip is-${p.status}`}>
                  <strong>{fa(i + 1)}</strong>
                  <bdi>{p.status === 'arrived' ? p.chunk : '…'}</bdi>
                  <span>{states[p.status]}</span>
                </li>
              ))}
            </ol>
            <div className="route-arrivals">
              <span>ترتیب رسیدن</span>
              {arrivals.length ? <ol aria-label="ترتیب رسیدن تکه‌ها">
                {arrivals.map(i => <li key={i}>{fa(i + 1)}</li>)}
              </ol> : <span>هنوز تکه‌ای نرسیده.</span>}
            </div>
          </>
        )}
        <p ref={statusRef} role="status" tabIndex="-1" className="route-trip-status">{status}</p>
        {started && !active && comparison && <p className="route-comparison">
          دفعه‌ی پیش همین نوشته از راه «{comparison.route.name}» در {fa(comparison.steps)} گام رسید. این بار از راه «{route.name}» در {fa(finish)} گام رسید.
        </p>}
      </div>

      <div className="route-photos">
        <h6>از نزدیک ببین</h6>
        <PartPhotos items={route.photos} />
      </div>
    </>
  );
}

function linkedRoute(target) {
  if (!target || target === 'message-routes' || target === 'part-9') return 'wifi';
  return messageRoutes.find(route => messageRouteAnchor(route.id) === target)?.id;
}

function locationTarget() {
  return window.history.state?.bookReturnTo || window.location.hash.slice(1) || new URLSearchParams(window.location.search).get('section');
}

export default function InternetPacketLab() {
  const [routeId, setRouteId] = useState(() => linkedRoute(locationTarget()) || 'wifi');
  const [message, setMessage] = useState('سلام پارسا!');
  const [tryLoss, setTryLoss] = useState(false);
  const lastDelivery = useRef(null);
  const labRef = useRef(null);
  const timingNote = useRef(null);
  const group = routeGroups.find((g) => g.routes.some((r) => r.id === routeId));
  const route = group.routes.find((r) => r.id === routeId);

  useEffect(() => {
    const lab = labRef.current;
    let frame;
    function revealTarget(target) {
      if (target === 'packet-travel-time') timingNote.current.open = true;
      const id = linkedRoute(target);
      if (id) setRouteId(id);
      return id;
    }
    function followHistory() {
      const target = locationTarget();
      const id = revealTarget(target);
      cancelAnimationFrame(frame);
      if (id && target === messageRouteAnchor(id)) {
        frame = requestAnimationFrame(() => {
          const header = document.getElementById(target);
          if (!header?.getClientRects().length) return;
          header.focus({ preventScroll: true });
          header.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      }
    }
    function revealResult(event) {
      revealTarget(event.detail);
    }
    lab.addEventListener('book-reveal', revealResult);
    followHistory();
    window.addEventListener('hashchange', followHistory);
    window.addEventListener('popstate', followHistory);
    return () => {
      cancelAnimationFrame(frame);
      lab.removeEventListener('book-reveal', revealResult);
      window.removeEventListener('hashchange', followHistory);
      window.removeEventListener('popstate', followHistory);
    };
  }, []);

  function chooseRoute(id) {
    setRouteId(id);
    const url = new URL(window.location.href);
    if (!url.hash && !url.searchParams.has('section')) {
      // The reader reached this activity by scrolling. Back should return to the route they left.
      window.history.replaceState({ ...window.history.state, bookReturnTo: messageRouteAnchor(routeId) }, '');
    }
    url.searchParams.delete('section');
    url.hash = messageRouteAnchor(id);
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
  }
  return (
    <div className="pw-lab message-route-lab" id="message-routes" ref={labRef}
      onFocus={event => {
        if (event.target === event.currentTarget && locationTarget() === 'message-routes') setRouteId('wifi');
      }}>
      <div className="pw-lab-header" id={messageRouteAnchor(routeId)} tabIndex="-1" aria-label={route.name}>
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Globe size={14} aria-hidden="true" /> سفر یک پیام
          </span>
          <h4 className="pw-lab-title">«سلام» از چه راهی برسد؟</h4>
        </div>
      </div>
      <div className="pw-lab-body">
        <div className="route-controls">
          <div className="route-groups" role="group" aria-label="کجای سفر را ببینیم؟">
            {routeGroups.map(g => (
              <button key={g.id} type="button" aria-pressed={g.id === group.id}
                onClick={() => { if (g.id !== group.id) chooseRoute(g.routes[0].id); }}>
                {g.title}
              </button>
            ))}
          </div>
          <label className="route-picker">
            <span><MapPinned size={15} aria-hidden="true" /> راه پیام</span>
            <CenteredSelect value={routeId} onChange={e => chooseRoute(e.target.value)}>
              {group.routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </CenteredSelect>
          </label>
        </div>
        <Trip key={routeId} route={route} message={message} setMessage={setMessage} tryLoss={tryLoss}
          setTryLoss={setTryLoss} lastDelivery={lastDelivery} />
        <details className="route-note" ref={timingNote} data-book-reveal="message-routes">
          <summary id="packet-travel-time" data-book-title="چرا زمان رسیدن پیام فرق می‌کند؟"
            data-book-aliases="پینگ|زمان رفت و برگشت|تاخیر شبکه"
            data-book-terms="ping latency delay round trip پینگ تأخیر بازی شلوغی شبکه زمان پیام">
            چرا زمان رسیدن پیام فرق می‌کند؟
          </summary>
          <p>
            بسته‌ها را در بازی آهسته می‌بینی تا بتوانی دنبالشان کنی. خط «شبکه‌های اینترنت» چند دستگاه و راهِ بین آن‌ها را یک‌جا نشان می‌دهد. در دنیای واقعی، بلندی راه،
            شلوغی شبکه و دستگاه‌های بین راه روی زمان رسیدن اثر می‌گذارند. «پینگ» زمان رفتن یک پیام
            آزمایشی و برگشتن جوابش است.
          </p>
          <p>
            اینجا هر تکه با چند حرف نشان داده می‌شود تا خواندنش آسان باشد. دستگاه‌های واقعی داده را با عددها می‌فرستند و هر راه، قانون خودش را دارد. در این بازی اگر تکه‌ای نرسد، فرستنده همان تکه را دوباره می‌فرستد. در بعضی بازی‌های آنلاین، به‌جای صبر کردن برای پیام قبلی، جای تازه‌ی بازیکن را می‌فرستند.
          </p>
        </details>
      </div>
    </div>
  );
}
