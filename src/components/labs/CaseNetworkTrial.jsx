import React, { useEffect, useRef } from 'react';
import { Cable, ChevronDown, Wifi, X } from 'lucide-react';
import { useTabCheckpoint } from '../useTabCheckpoint';
import './caseNetworkTrial.css';

// Two example traces from the same fictional case; identifiers run from 1 to 100.
const traces = {
  wifi: { label: 'وای‌فای', Icon: Wifi, roundTrip: 200, missed: new Set([8, 15, 21, 40, 50, 57, 68, 82, 97]) },
  cable: { label: 'کابل', Icon: Cable, roundTrip: 26, missed: new Set([57]) },
};
const total = 100;
const numbers = Array.from({ length: total }, (_, i) => i + 1);
const fa = n => n.toLocaleString('fa-IR');

const emptyTrial = {
  open: false, active: null,
  wifi: { sent: 0, recorded: false }, cable: { sent: 0, recorded: false },
};

function validTrial(value) {
  if (typeof value?.open !== 'boolean' || ![null, 'wifi', 'cable'].includes(value.active)) return false;
  return Object.keys(traces).every(id => {
    const run = value[id];
    return Number.isInteger(run?.sent) && run.sent >= 0 && run.sent <= total &&
      typeof run.recorded === 'boolean' && (run.sent < total || run.recorded);
  });
}

function countPackets(trial, id, sent) {
  return { ...trial, active: id, [id]: { sent, recorded: trial[id].recorded || sent === total } };
}

export default function CaseNetworkTrial() {
  const [trial, setTrial] = useTabCheckpoint('parsa.detective-network-trial.v1', emptyTrial, validTrial, { saveOnChange: true });
  const { active, open } = trial;
  const sent = trial[active]?.sent || 0;
  const finished = sent === total;
  const trace = traces[active];
  const complete = trial.wifi.recorded && trial.cable.recorded;
  const diagram = useRef(null);

  useEffect(() => {
    if (!open || !active || finished) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const book = diagram.current.closest('main');
    let visible = false;
    let timer;
    function advance() {
      setTrial(previous => previous.active !== active || !previous.open ? previous
        : countPackets(previous, active, motion.matches ? total : Math.min(total, previous[active].sent + 10)));
    }
    function followVisibility() {
      window.clearInterval(timer);
      if (document.hidden || !visible || book?.inert || document.querySelector('dialog:modal')) return;
      if (motion.matches) advance();
      else timer = window.setInterval(advance, 125);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      followVisibility();
    });
    const layers = new MutationObserver(changes => {
      if (changes.some(({ target }) => target === book || target.tagName === 'DIALOG')) followVisibility();
    });
    layers.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['inert', 'open'] });
    observer.observe(diagram.current);
    document.addEventListener('visibilitychange', followVisibility);
    motion.addEventListener('change', followVisibility);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      layers.disconnect();
      document.removeEventListener('visibilitychange', followVisibility);
      motion.removeEventListener('change', followVisibility);
    };
  }, [open, active, finished, setTrial]);

  function send(route) {
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTrial(previous => {
      const current = previous[route].sent;
      const next = instant ? total : current === total ? 0 : current;
      return countPackets(previous, route, next);
    });
  }

  return <details className="case-network-trial" open={open} onToggle={event => {
    const expanded = event.currentTarget.open;
    setTrial(previous => previous.open === expanded ? previous : { ...previous, open: expanded });
  }}>
    <summary onClick={event => {
      event.preventDefault();
      setTrial(previous => ({ ...previous, open: !previous.open }));
    }}>آزمایشِ وای‌فای و کابل <ChevronDown size={15} aria-hidden="true"/></summary>
    <p>پارسا ۱۰۰ بار از سرورِ بازی می‌پرسد «آنجایی؟» و جواب‌ها را می‌شمارد. یک بار با وای‌فای امتحان کن و یک بار با کابل. هر دو بار از همان سرور می‌پرسی.</p>
    <div className="case-trial-buttons" role="group" aria-label="راه فرستادن صد پیام">
      {Object.entries(traces).map(([id, { label, Icon }]) =>
        <button key={id} type="button" aria-pressed={active === id} onClick={() => send(id)}>
          <Icon size={15} aria-hidden="true"/> با {label} بفرست
        </button>)}
    </div>
    {active && <figure className="case-trial-samples">
      <figcaption><strong>{trace.label}</strong><span>{fa(sent)} از ۱۰۰ پیام بررسی شد</span></figcaption>
      <div ref={diagram} className="case-packet-trace" aria-hidden="true">
        {numbers.map(n => {
          const state = n > sent ? 'waiting' : trace.missed.has(n) ? 'missed' : 'arrived';
          return <i className={state} key={n}>{state === 'missed' && <X />}</i>;
        })}
      </div>
      <div className="case-trial-key"><span><i aria-hidden="true" />جواب رسید</span><span><X aria-hidden="true" />بی‌جواب</span></div>
    </figure>}
    <div className="case-trial-result" role="status">
      {active && !finished && 'پارسا پیام می‌فرستد و منتظر جواب‌هاست.'}
      {finished && <span>{trace.label} · {fa(total - trace.missed.size)} جواب برگشت. {fa(trace.missed.size)} پیام بی‌جواب ماند.</span>}
    </div>
    {(trial.wifi.recorded || trial.cable.recorded) && <table>
      <caption>نتیجه‌ی همین پرونده</caption>
      <thead><tr><th scope="col">اتصال</th><th scope="col">بی‌جواب</th><th scope="col">زمانِ یک رفت‌وبرگشت</th></tr></thead>
      <tbody>{Object.entries(traces).filter(([id]) => trial[id].recorded).map(([id, record]) =>
        <tr key={id}><th scope="row">{record.label}</th><td>{fa(record.missed.size)} از ۱۰۰</td><td>{fa(record.roundTrip)} میلی‌ثانیه</td></tr>)}</tbody>
    </table>}
    {complete && <p>این بار با کابل جواب‌های بیشتری برگشتند. پس وای‌فایِ این اتاق یک سرنخ است. اگر جوابی نرسد، ممکن است خودِ پیام در راه مانده باشد یا جوابش.</p>}
  </details>;
}
