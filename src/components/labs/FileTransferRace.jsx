import React, { useState } from 'react';
import { Disc3, Film, Flag, HardDrive, Images, Pause, Play, RotateCcw, StepForward, Truck } from 'lucide-react';
import useRaceClock from '../useRaceClock';

const files = [
  { name: 'آلبوم عکس‌ها', mb: 100, Icon: Images },
  { name: 'فیلم کوتاه', mb: 300, Icon: Film },
];
const drives = [
  { name: 'اس‌اس‌دی', rate: 400, Icon: HardDrive, color: '#6ca9b4' },
  { name: 'هارد چرخان', rate: 100, Icon: Disc3, color: '#c38d64' },
];
const displayMsPerSecond = 8000;
const stepMs = displayMsPerSecond / 4;
const fa = value => value.toLocaleString('fa-IR');

export default function FileTransferRace({ active }) {
  const [size, setSize] = useState(files[0].mb);
  const finish = size / drives[1].rate * displayMsPerSecond;
  const { panel, elapsed, running, reduced, seek, play, pause } = useRaceClock(active, finish);
  const finished = elapsed === finish;
  const ssdDone = elapsed >= size / drives[0].rate * displayMsPerSecond;
  const next = () => seek(finished ? stepMs : elapsed + stepMs);
  const feedback = finished ? 'هر دو حافظه همان فایل را کامل خواندند. اندازه‌ی دیگر را هم امتحان کن.'
    : ssdDone ? 'اس‌اس‌دی فایل را کامل خواند. کامیونش کنار خط پایان می‌ماند تا هارد هم برسد.'
    : !elapsed && !running ? 'هر دو کامیون منتظرند. اندازه‌ی فایل را انتخاب کن و خواندن را شروع کن.'
    : running ? 'هر دو حافظه مشغول خواندن‌اند. به شمارنده‌ها نگاه کن.'
    : reduced ? 'یک قدم دیگر بزن و ببین هر کامیون چند مگابایت جلو می‌رود.'
    : 'کامیون‌ها همین‌جا می‌ایستند. یک قدم جلو برو یا خواندن را ادامه بده.';

  return <div ref={panel} className="file-transfer">
    <p>این بار می‌خواهیم همه‌ی فایل را بخوانیم. هر کامیون نشان می‌دهد چه‌قدر از همان فایل خوانده شده است. اگر فایل سه برابر شود، چه‌قدر بیشتر باید صبر کنی؟</p>
    <div className="file-picks" role="group" aria-label="اندازه‌ی فایل">
      {files.map(({ name, mb, Icon }) => <button key={mb} type="button" aria-pressed={size === mb} onClick={() => {
        if (size !== mb) { seek(0); setSize(mb); }
      }}><Icon size={17} aria-hidden="true" /><strong>{name}</strong><span>{fa(mb)} مگابایت</span></button>)}
    </div>
    <div className="file-tracks">
      {drives.map(({ name, rate, Icon, color }) => {
        const amount = Math.min(size, Math.floor(elapsed * rate / displayMsPerSecond));
        const done = amount === size;
        return <div className="file-lane" key={name} style={{ '--file-color': color }}>
          <div className="file-lane-name"><Icon size={19} aria-hidden="true" /><span><strong>{name}</strong><small>{fa(rate)} مگابایت در ثانیه</small></span></div>
          <div className="file-road" aria-hidden="true"><Flag className="file-finish-flag" />
            <div className="file-road-line">
              <span style={{ left: (100 - amount / size * 100) + '%' }}><Truck size={27} /></span>
            </div>
          </div>
          <div className="file-readout"><strong>{fa(amount)} از {fa(size)} مگابایت</strong>
            <small>{done ? 'خوانده شد در ' + fa(size / rate) + ' ثانیه' : running ? 'در حال خواندن' : elapsed ? reduced ? 'منتظر قدم بعدی' : 'مکث' : 'آماده'}</small>
          </div>
        </div>;
      })}
    </div>
    <div className="file-actions">
      <button className="pw-primary-btn" type="button" onClick={running ? pause : reduced ? next : play}>
        {running ? <Pause size={16} /> : finished ? <RotateCcw size={16} /> : <Play size={16} />}
        {running ? 'مکث' : finished ? 'دوباره از اول' : reduced && elapsed ? 'قدم بعدی' : elapsed ? 'ادامه‌ی خواندن' : 'شروع خواندن'}
      </button>
      {!reduced && <button className="memory-step-btn" type="button" onClick={next}>
        <StepForward size={15} aria-hidden="true" />{finished ? 'اولین قدمِ دور تازه' : 'یک قدم جلو'}
      </button>}
      <span role="status">{feedback}</span>
    </div>
    <p className="file-rate-note">سرعت‌های این بازی نمونه‌اند. هر قدم، یک‌چهارم ثانیه از زمانِ خواندن فایل است. حرکت خودکارِ کامیون‌ها هشت برابر آهسته‌تر است تا آن را دنبال کنی.</p>
  </div>;
}
