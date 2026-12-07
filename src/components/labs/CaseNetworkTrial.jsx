import React, { useEffect, useState } from 'react';
import { Cable, ChevronDown, Wifi } from 'lucide-react';
import './caseNetworkTrial.css';

// Two example traces from the same fictional case; identifiers run from 1 to 100.
const traces = {
  wifi: { label: 'وای‌فای', Icon: Wifi, roundTrip: 200, missed: new Set([8, 15, 21, 40, 50, 57, 68, 82, 97]) },
  cable: { label: 'کابل', Icon: Cable, roundTrip: 26, missed: new Set([57]) },
};
const total = 100;
const numbers = Array.from({ length: total }, (_, i) => i + 1);
const fa = n => n.toLocaleString('fa-IR');

export default function CaseNetworkTrial() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [counts, setCounts] = useState({ wifi: 0, cable: 0 });
  const sent = counts[active] || 0;
  const finished = sent === total;
  const trace = traces[active];
  const complete = counts.wifi === total && counts.cable === total;

  useEffect(() => {
    if (!open || !active || finished) return;
    const timer = window.setInterval(() => {
      setCounts(previous => ({ ...previous, [active]: Math.min(total, previous[active] + 10) }));
    }, 125);
    return () => clearInterval(timer);
  }, [open, active, finished]);

  function send(route) {
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCounts(previous => ({ ...previous, [route]: instant ? total : 0 }));
    setActive(route);
  }

  return <details className="case-network-trial" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>آزمایشِ وای‌فای و کابل <ChevronDown size={15} aria-hidden="true"/></summary>
    <p>اینجا آزمایشِ پارسا را مثل یک بازی تکرار می‌کنی. هر بار ۱۰۰ پیام به همان سرور بازی می‌رود. فقط راهِ کامپیوتر تا روتر را عوض کن.</p>
    <div className="case-trial-buttons" role="group" aria-label="راه فرستادن صد پیام">
      {Object.entries(traces).map(([id, { label, Icon }]) =>
        <button key={id} type="button" aria-pressed={active === id} onClick={() => send(id)}>
          <Icon size={15} aria-hidden="true"/> با {label} بفرست
        </button>)}
    </div>
    {active && <div className="case-packet-trace" dir="ltr" aria-hidden="true">
      {numbers.map(n => {
        const state = n > sent ? 'waiting' : trace.missed.has(n) ? 'missed' : 'arrived';
        return <i className={state} key={n}>{state === 'missed' ? '×' : ''}</i>;
      })}
    </div>}
    <div className="case-trial-result" role="status">
      {active && !finished && 'پیام‌ها در راه‌اند…'}
      {finished && <span>{trace.label} · {fa(total - trace.missed.size)} رسید و {fa(trace.missed.size)} نرسید. هر ضربدر یعنی یک پیام نرسیده.</span>}
    </div>
    {(counts.wifi === total || counts.cable === total) && <table>
      <caption>نتیجه‌ی همین پرونده</caption>
      <thead><tr><th scope="col">اتصال</th><th scope="col">نرسید</th><th scope="col">رفت‌وبرگشتِ یک پیام</th></tr></thead>
      <tbody>{Object.entries(traces).filter(([id]) => counts[id] === total).map(([id, record]) =>
        <tr key={id}><th scope="row">{record.label}</th><td>{fa(record.missed.size)} از ۱۰۰</td><td>{fa(record.roundTrip)} میلی‌ثانیه</td></tr>)}</tbody>
    </table>}
    {complete && <p>این بار با کابل پیام‌های بیشتری رسیدند. یک پیام هم هنوز نرسید. این نتیجه سرنخی است که وای‌فایِ این اتاق در مشکل نقش داشته.</p>}
  </details>;
}
