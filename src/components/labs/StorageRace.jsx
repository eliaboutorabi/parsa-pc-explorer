import React, { useEffect, useRef, useState } from 'react';
import { Clock3, Cpu, Disc3, HardDrive, MemoryStick, Play, RotateCcw } from 'lucide-react';
import { PencilGame } from '../story/WorkshopGames';
import './storageRace.css';

const tiers = [
  { name: 'کَشِ پردازنده', Icon: Cpu, latency: '۱ نانوثانیه', scaled: '۱ ثانیه', rank: 'اول', duration: 550, color: '#9b81c7' },
  { name: 'رَم', Icon: MemoryStick, latency: '۶۰ نانوثانیه', scaled: '۱ دقیقه', rank: 'دوم', duration: 1250, color: '#5ba6b1' },
  { name: 'اس‌اس‌دی', Icon: HardDrive, latency: '۵۰ هزار نانوثانیه', scaled: 'حدود ۱۴ ساعت', rank: 'سوم', duration: 2600, color: '#ca965b' },
  { name: 'هارد چرخان', Icon: Disc3, latency: '۸ میلیون نانوثانیه', scaled: 'حدود ۹۳ روز', rank: 'چهارم', duration: 4600, color: '#cf8292' },
];
const finishTime = tiers[tiers.length - 1].duration;

export default function StorageRace({ active, pencilRef }) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [humanScale, setHumanScale] = useState(false);
  const clock = useRef(0);
  const finished = elapsed >= finishTime;
  const arrivals = tiers.filter(tier => elapsed >= tier.duration).length;

  useEffect(() => {
    if (!running || !active) return;
    let frame;
    function syncClock() {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      const start = performance.now() - clock.current;
      function draw(now) {
        clock.current = Math.max(0, Math.min(finishTime, now - start));
        setElapsed(clock.current);
        if (clock.current >= finishTime) setRunning(false);
        else frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }
    syncClock();
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, [running, active]);

  function start() {
    if (running) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    clock.current = reduce ? tiers[finished ? 0 : arrivals].duration : 0;
    setElapsed(clock.current);
    setRunning(!reduce);
  }

  return (
    <div className="pw-lab-body memory-race">
      <p className="pw-lab-intro">پردازنده یک تکه اطلاعات کوچک می‌خواهد. اگر آن تکه در هر کدام از این چهار جا باشد، کدام زودتر جواب می‌دهد؟ مسابقه را شروع کن. خط هر حافظه وقتی به آخر برسد، جوابش رسیده است.</p>
      <div className="pw-race-top">
        <button type="button" className="pw-primary-btn" aria-disabled={running} onClick={start}>
          {finished ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {running ? 'منتظر جواب‌ها…' : finished ? 'مسابقهٔ دوباره' : elapsed ? 'جواب بعدی' : 'شروع مسابقه'}
        </button>
        <span role="status">
          {finished ? 'همه جواب دادند. کَش اول رسید و هارد چرخان آخر.' : arrivals ? `جوابِ ${tiers[arrivals - 1].name} رسید.` : running ? 'درخواست فرستاده شد.' : 'هر چهار حافظه با هم شروع می‌کنند.'}
        </span>
        <label className="memory-scale-switch">
          <input type="checkbox" checked={humanScale} onChange={event => setHumanScale(event.target.checked)} />
          هر نانوثانیه را یک ثانیه نشان بده
        </label>
      </div>
      <div className="pw-race-tracks">
        {tiers.map(({ name, Icon, latency, scaled, rank, duration, color }) => {
          const progress = Math.min(1, elapsed / duration);
          return (
            <div className="pw-race-row" key={name} style={{ '--tier-color': color }}>
              <span className="memory-tier-icon"><Icon size={20} aria-hidden="true" /></span>
              <div className="memory-tier-label"><strong>{name}</strong><small>{humanScale ? scaled : latency}</small></div>
              <div className="pw-race-bar-track" aria-hidden="true">
                <i style={{ transform: `scaleX(${progress})` }} />
              </div>
              <span className="memory-tier-result" data-arrived={progress === 1}>
                {progress === 1 ? `${rank} رسید` : running || elapsed ? 'در راه' : 'آماده'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="memory-time-scale">
        <Clock3 size={18} aria-hidden="true" />
        <p>{humanScale
          ? 'به زمان‌های کنار قطعه‌ها نگاه کن. اگر کَش به جای یک نانوثانیه یک ثانیه منتظرت بگذارد، انتظار هارد چرخان با همین حساب حدود ۹۳ روز می‌شود!'
          : 'یک نانوثانیه، یک میلیاردمِ ثانیه است. برای دیدن فرق این زمان‌های کوچک، گزینهٔ «هر نانوثانیه را یک ثانیه نشان بده» را بزن.'} زمان‌ها نمونه‌اند. در بازی، فاصلهٔ رسیدن جواب‌ها را کوتاه کرده‌ایم.</p>
      </div>
      <details ref={pencilRef} className="memory-pencil" data-book-reveal="memory-workshop">
        <summary>با مداد، مسیر کوتاه و بلند را امتحان کن</summary>
        <PencilGame />
      </details>
    </div>
  );
}
