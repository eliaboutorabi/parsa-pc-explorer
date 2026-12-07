import React, { useState } from 'react';
import useMemoryRaceClock from './useMemoryRaceClock';
import FileTransferRace from './FileTransferRace';
import { Clock3, Cpu, Disc3, HardDrive, MemoryStick, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { PencilGame } from '../story/WorkshopGames';
import './storageRace.css';

const tiers = [
  { name: 'کَشِ پردازنده', Icon: Cpu, latency: '۱ نانوثانیه', scaled: '۱ ثانیه', rank: 'اول', duration: 1600, color: '#9b81c7' },
  { name: 'رَم', Icon: MemoryStick, latency: '۶۰ نانوثانیه', scaled: '۱ دقیقه', rank: 'دوم', duration: 3000, color: '#5ba6b1' },
  { name: 'اس‌اس‌دی', Icon: HardDrive, latency: '۵۰ هزار نانوثانیه', scaled: 'حدود ۱۴ ساعت', rank: 'سوم', duration: 5000, color: '#ca965b' },
  { name: 'هارد چرخان', Icon: Disc3, latency: '۸ میلیون نانوثانیه', scaled: 'حدود ۹۳ روز', rank: 'چهارم', duration: 8000, color: '#cf8292' },
];
const finishTime = tiers[tiers.length - 1].duration;

export default function StorageRace({ active, pencilRef, fileRef }) {
  const { panel, elapsed, running, reduced, seek, play, pause } = useMemoryRaceClock(active, finishTime);
  const [humanScale, setHumanScale] = useState(false);
  const finished = elapsed >= finishTime;
  const arrivals = tiers.filter(tier => elapsed >= tier.duration).length;
  function nextReply() {
    seek(tiers[finished ? 0 : arrivals].duration);
  }

  return (
    <div className="pw-lab-body memory-race">
      <p className="pw-lab-intro">پردازنده یک تکه اطلاعات کوچک می‌خواهد. اگر آن تکه در هر کدام از این چهار جا باشد، کدام زودتر جواب می‌دهد؟ مسابقه را شروع کن. خط هر حافظه وقتی به آخر برسد، جوابش رسیده است.</p>
      <section className="memory-latency" ref={panel} aria-label="مسابقه‌ی اولین جواب">
        <div className="pw-race-top">
          <button type="button" className="pw-primary-btn" onClick={running ? pause : reduced ? nextReply : play}>
            {running ? <Pause size={16} aria-hidden="true" /> : finished ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {running ? 'مکث' : finished ? 'مسابقهٔ دوباره' : elapsed ? reduced ? 'جواب بعدی' : 'ادامه‌ی مسابقه' : 'شروع مسابقه'}
          </button>
          {!reduced && <button type="button" className="memory-step-btn" onClick={nextReply}>
            <StepForward size={15} aria-hidden="true" />{finished ? 'اولین جوابِ دور تازه' : 'جواب بعدی'}
          </button>}
          <span role="status">
            {finished ? 'همه جواب دادند. کَش اول رسید و هارد چرخان آخر.' : arrivals ? `جوابِ ${tiers[arrivals - 1].name} رسید.` : running ? 'درخواست فرستاده شد.' : elapsed ? 'مسابقه همین‌جا مکث کرده است. می‌توانی جواب بعدی را ببینی.' : 'هر چهار حافظه با هم شروع می‌کنند.'}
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
                  {progress === 1 ? `${rank} رسید` : running ? 'در راه' : elapsed ? 'منتظر ادامه' : 'آماده'}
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
      </section>
      <details ref={fileRef} className="memory-file-study" data-book-reveal="memory-workshop">
        <summary id="storage-files" data-book-title="مسابقه‌ی خواندن یک فایل کامل"
          data-book-aliases="مسابقه فایل|اندازه فایل|سرعت خواندن فایل|file transfer|file race"
          data-book-terms="فیلم عکس کامیون اس اس دی هارد خواندن حجم فایل مگابایت انتقال سرعت storage file size throughput"
          onClick={() => {
            const url = new URL(window.location.href);
            url.searchParams.delete('section');
            url.hash = fileRef.current.open ? 'storage-race' : 'storage-files';
            window.history.replaceState(window.history.state, '', url);
          }}>یک فایل کامل کی می‌رسد؟</summary>
        <FileTransferRace active={active} />
      </details>
      <details ref={pencilRef} className="memory-pencil" data-book-reveal="memory-workshop">
        <summary>با مداد، مسیر کوتاه و بلند را امتحان کن</summary>
        <PencilGame />
      </details>
    </div>
  );
}
