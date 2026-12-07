import { useId, useRef, useState } from 'react';
import { ArrowLeft, Cable, Check, CircleHelp, CircuitBoard, Cpu, Gamepad2, HardDrive, Monitor, Pencil, Rabbit, RotateCcw } from 'lucide-react';
import ExpandableImage from '../ExpandableImage';
import photos from '../../data/partPhotos.json';
import './powerRoutes.css';

const workloads = [
  { label: 'میز کار', Icon: Monitor, watts: [30, 12, 11, 1] },
  { label: 'بازی خرگوش', Icon: Rabbit, watts: [34, 31, 38, 1] },
  { label: 'بازی سه‌بعدی', Icon: Gamepad2, watts: [42, 75, 160, 2] },
];

const cables = {
  atx: { label: 'برق مادربرد', code: 'ATX', shape: 'دو ردیفِ دوازده‌تایی', contacts: 24, photo: 'atx', hint: 'سر پهنِ این کابل به مادربرد می‌رسد.' },
  eps: { label: 'برق پردازنده', code: 'CPU / EPS', shape: 'چهار خانه و چهار خانه', contacts: 8, split: 2, photo: 'eps', hint: 'این دو تکه‌ی چهارخانه کنار پردازنده به مادربرد می‌رسند.' },
  pcie: { label: 'برق کارت گرافیک', code: 'PCI-E', shape: 'شش خانه و دو خانه', contacts: 8, split: 3, photo: 'pcie-power', hint: 'این تکه‌ی شش‌خانه و تکه‌ی دوخانه برای برقِ کمکی کارت گرافیک‌اند.' },
  sata: { label: 'برق ساتا', code: 'SATA POWER', shape: 'پهن با ۱۵ تیغه', contacts: 15, flat: true, photo: 'sata-power', hint: 'سر پهنِ ساتا برق را به حافظه می‌رساند.' },
  data: { label: 'داده‌ی ساتا', code: 'SATA DATA', shape: 'باریک با ۷ تیغه', contacts: 7, flat: true, photo: 'sata', hint: 'سیم باریک ساتا فایل‌ها را بین حافظه و مادربرد جابه‌جا می‌کند. خودِ حافظه برق را جداگانه از سر پهن می‌گیرد.' },
};

const parts = [
  { name: 'مادربرد', group: 'مادربرد و بقیه', Icon: CircuitBoard, photo: 'motherboard', cable: 'atx', size: '۲۴ خانه',
    detail: 'دو ردیف دوازده‌تایی را ببین. این سیم از پاور به مادربرد می‌رسد. مادربرد برق را به بخش‌هایی مثل رَم هم می‌رساند.',
    voltage: 'از این کابل چند ولتاژ، از جمله ۳٫۳ و ۵ و ۱۲ ولت، به بُرد می‌رسد.' },
  { name: 'پردازنده', group: 'پردازنده', Icon: Cpu, photo: 'cpu-lid', cable: 'eps', size: '۴ + ۴ خانه',
    detail: 'کابل برق پردازنده دو بخشِ چهارخانه دارد. سرش روی مادربرد، نزدیک پردازنده، می‌نشیند. مدارهای همان‌جا برق را برای تراشه تنظیم می‌کنند.',
    voltage: 'کابل ۱۲ ولت می‌آورد. مدار مادربرد آن را برای پردازنده پایین می‌آورد.' },
  { name: 'کارت گرافیک', group: 'کارت گرافیک', Icon: GraphicsCard, photo: 'gpu', cable: 'pcie', size: '۶ + ۲ خانه',
    detail: 'دو تکه‌ی شش‌خانه و دوخانه را ببین. کنار هم برق کمکی را به لبه‌ی کارت می‌رسانند. بخشی از برق کارت هم از شیار مادربرد می‌آید.',
    voltage: 'برق کمکی این کارت از کابل ۱۲ ولت می‌آید.' },
  { name: 'اس‌اس‌دی', group: 'اس‌اس‌دی', Icon: HardDrive, photo: 'ssd', cable: 'sata', size: '۱۵ تیغه',
    detail: 'روی لبه‌ی اس‌اس‌دی دو جا هست. سر پهن از پاور برق می‌آورد. سیم باریک‌تر به مادربرد می‌رود تا فایل‌ها را جابه‌جا کند.',
    voltage: 'اس‌اس‌دی ساتای پارسا از این راه برق ۵ ولت می‌گیرد.' },
];

const fa = n => n.toLocaleString('fa-IR');

function GraphicsCard({ size, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M2 4h2v15m0-12h17v10H4m4 0v2h8v-2" /><circle cx="10" cy="12" r="2.7" /><path d="M16 10h2m-2 4h2" />
  </svg>;
}

function ConnectorFace({ id }) {
  const { contacts, flat, split } = cables[id];
  const columns = flat ? contacts : contacts / 2;
  const pitch = flat ? 5 : 13;
  const width = columns * pitch + 14;
  return <svg className="psu-plug" viewBox={`0 0 ${width + 8} 46`} aria-hidden="true">
    {flat ? <>
      <path d={`M4 10h${width - 8}v9h6v15H4Z`} fill="#363949" stroke="#9298ac" strokeWidth="2"/>
      {Array.from({ length: contacts }, (_, i) => <rect key={i} x={9 + i * pitch} y="18" width="2.4" height="10" rx=".5" fill="#e9be73"/>)}
    </> : <>
      <rect x={width / 2 - 7} y="3" width="20" height="8" rx="2" fill="#778198"/>
      <rect x="4" y="9" width={width} height="32" rx="4" fill="#404557" stroke="#9199ad" strokeWidth="2"/>
      {Array.from({ length: contacts }, (_, i) =>
        <rect key={i} x={12 + (i % columns) * pitch} y={14 + Math.floor(i / columns) * 13} width="8" height="8" rx="2"
          fill="#17202b" stroke="#8790a5" strokeWidth="1"/>)}
      {split && <line x1={9 + split * pitch} y1="10" x2={9 + split * pitch} y2="40" stroke="#f0cf83" strokeWidth="2.5"/>}
    </>}
  </svg>;
}

function RoutePhoto({ id }) {
  const photo = photos[id];
  return <ExpandableImage src={`./photos/${id}.webp`} fullSrc={photo.large ? `./photos/${photo.large}` : undefined}
    alt={photo.name} label={photo.name} caption={photo.caption} credit={photo} width={photo.width} height={photo.height} />;
}

export default function PowerRoutes() {
  const [work, setWork] = useState(0);
  const [selected, setSelected] = useState(0);
  const [practice, setPractice] = useState(false);
  const [guess, setGuess] = useState(null);
  const [solved, setSolved] = useState([]);
  const [photoOpen, setPhotoOpen] = useState(false);
  const heading = useId();
  const optionGroup = useRef(null);
  const part = parts[selected];
  const connector = cables[part.cable];
  const right = guess === part.cable;
  const showCable = !practice || right;
  const total = workloads[work].watts.reduce((sum, watts) => sum + watts, 0);

  function choosePart(i) {
    setSelected(i);
    setGuess(null);
    setPhotoOpen(false);
  }

  function chooseMode(test) {
    setPractice(test);
    choosePart(selected);
  }

  function answer(id) {
    setGuess(id);
    if (id === part.cable) setSolved(old => old.includes(selected) ? old : [...old, selected]);
  }

  function nextRound() {
    const next = parts.findIndex((_, i) => !solved.includes(i));
    if (next === -1) setSolved([]);
    choosePart(next === -1 ? 0 : next);
    requestAnimationFrame(() => optionGroup.current?.querySelector('button')?.focus());
  }

  return (
    <section className="psu-bench" id="power-routes" aria-labelledby={heading}
      data-book-terms="پاور منبع تغذیه توان وات برق سیم کابل کابل‌ها ساتا ATX CPU EPS PCI-E PCIe SATA PSU">
      <header>
        <h3 id={heading}>برق کدام قطعه را دنبال می‌کنی؟</h3>
        <p>از میز کار به بازی برو. کدام قطعه حالا برق بیشتری می‌خواهد؟ روی همان قطعه بزن تا راهِ برقش را ببینی.</p>
      </header>
      <div className="psu-work">
        <div className="psu-jobs" role="group" aria-label="کار کامپیوتر">
          {workloads.map(({ label, Icon }, i) => <button key={label} type="button" aria-pressed={work === i} onClick={() => setWork(i)}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>)}
        </div>
        <div className="psu-meter">
          <div><span>توانی که به قطعه‌ها می‌رسد</span><strong>{fa(total)} وات</strong></div>
          <meter min="0" max="850" value={total} aria-label="توان خروجی از ظرفیت ۸۵۰ وات" aria-valuetext={fa(total) + ' از ۸۵۰ وات'} />
          <small>توان را با وات می‌سنجیم. سقف پاور ۸۵۰ وات است. عددهای مصرف نمونه‌اند.</small>
        </div>
      </div>
      <div className="psu-destinations" role="group" aria-label="قطعه و سهم آن از توان">
        {parts.map(({ group, Icon }, i) => <button key={group} type="button" aria-pressed={selected === i} onClick={() => choosePart(i)}>
          <Icon size={18} aria-hidden="true" /><span>{group}</span><small>{fa(workloads[work].watts[i])} وات</small>
        </button>)}
      </div>
      <div className="psu-modes" role="group" aria-label="روش بازی">
        <button type="button" aria-pressed={!practice} onClick={() => chooseMode(false)}><Cable size={15} aria-hidden="true" />مسیر را ببین</button>
        <button type="button" aria-pressed={practice} onClick={() => chooseMode(true)}><Pencil size={15} aria-hidden="true" />خودم سیم را پیدا می‌کنم</button>
      </div>
      <div className="psu-route" aria-label={'راه برق ' + part.name}>
        <div className="psu-station"><RoutePhoto id="psu" /><strong>پاور</strong><small>برق را آماده می‌کند</small></div>
        <ArrowLeft size={21} aria-hidden="true" className="psu-arrow" />
        <div className="psu-station psu-wire">
          <div className="psu-face">{showCable ? <ConnectorFace id={part.cable} /> : <CircleHelp size={35} aria-hidden="true" />}</div>
          <strong>{showCable ? connector.label : 'کدام سیم؟'}</strong>
          <small>{showCable ? part.size : 'از پایین انتخاب کن'}</small>
        </div>
        <ArrowLeft size={21} aria-hidden="true" className="psu-arrow" />
        <div className="psu-station"><RoutePhoto id={part.photo} /><strong>{part.name}</strong><small>{fa(workloads[work].watts[selected])} وات{selected === 0 ? ' با بقیه' : ''}</small></div>
      </div>
      {practice && <div className="psu-challenge">
        <div className="psu-question"><h4>{'برای ' + part.name + ' کدام سیم را برمی‌داری؟'}</h4><span>{fa(solved.length)} از ۴ مسیر پیدا شده</span></div>
        <div className="psu-choices" ref={optionGroup} role="group" aria-label="انتخاب سر سیم">
          {Object.entries(cables).map(([id, cable]) => <button key={id} type="button" aria-pressed={guess === id}
            aria-label={cable.shape + '، ' + cable.code}
            onClick={() => answer(id)}>
            <ConnectorFace id={id} /><strong>{cable.shape}</strong><bdi dir="ltr">{cable.code}</bdi>
          </button>)}
        </div>
        <div className="psu-answer" role="status">
          {guess && (right ? <><Check size={17} aria-hidden="true" /><span>راهش را پیدا کردی! {part.voltage}</span></> : <>{cables[guess].hint} یک سیم دیگر را امتحان کن.</>)}
        </div>
        {right && <button type="button" className="psu-next" onClick={nextRound}>
          {solved.length === parts.length ? <RotateCcw size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}
          {solved.length === parts.length ? 'تمرین از اول' : 'قطعه‌ی بعدی'}
        </button>}
      </div>}
      {showCable && <div className="psu-detail">
        <p>{part.detail} {!practice && part.voltage}</p>
        {photos[connector.photo] && <details key={connector.photo} onToggle={e => setPhotoOpen(e.currentTarget.open)}>
          <summary>عکس نزدیک سرِ سیم</summary>
          {photoOpen && <div className="psu-contact-photo"><RoutePhoto id={connector.photo} /></div>}
        </details>}
      </div>}
    </section>
  );
}
