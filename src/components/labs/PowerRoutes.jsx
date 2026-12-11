import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Cable, Check, CircleHelp, CircuitBoard, Cpu, Gamepad2, HardDrive, Monitor, Pencil, PlugZap, Rabbit, RotateCcw, Unplug } from 'lucide-react';
import ExpandableImage from '../ExpandableImage';
import photos from '../../data/partPhotos.json';
import SataFileBench from './SataFileBench';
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
  { name: 'مادربرد', group: 'بُرد، رَم و فن‌ها', Icon: CircuitBoard, photo: 'motherboard', cable: 'atx', size: '۲۴ خانه',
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

const routeModes = [
  { id: 'power-route-guide', practice: false, Icon: Cable, title: 'مسیر را ببین',
    aliases: 'راه برق قطعه‌ها|دنبال کردن سیم برق', terms: 'راهنما مسیر برق پریز مادربرد پردازنده پاور power cable route' },
  { id: 'power-route-practice', practice: true, Icon: Pencil, title: 'خودم سیم را پیدا می‌کنم',
    aliases: 'تمرین پیدا کردن سیم|بازی سر سیم‌ها', terms: 'تشخیص انتخاب سیم کابل برق تمرین چهار مسیر connector quiz EPS PCIe SATA ATX' },
];

function linkedRouteMode() {
  const url = new URL(window.location.href);
  const target = window.history.state?.bookReturnTo || url.hash.slice(1) || url.searchParams.get('section');
  if (target === 'power-routes') return routeModes[0];
  return routeModes.find(mode => mode.id === target);
}

const capacity = 850;
const loadColors = ['#8473b0', '#c58458', '#6399b1', '#aa7798'];
const fa = n => n.toLocaleString('fa-IR');

function GraphicsCard({ size, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M2 4h2v15m0-12h17v10H4m4 0v2h8v-2" /><circle cx="10" cy="12" r="2.7" /><path d="M16 10h2m-2 4h2" />
  </svg>;
}

function ConnectorFace({ id }) {
  const { contacts, flat, split } = cables[id];
  const columns = flat ? contacts : contacts / 2;
  const groups = split ? [split, columns - split] : [columns];
  const gap = 12;
  const width = flat ? contacts * 5 + 14 : columns * 13 + groups.length * 6 + (split ? gap : 0);
  return <svg className="psu-plug" viewBox={`${(width - 174) / 2} -4 174 54`} aria-hidden="true">
    {flat ? <>
      <path d={`M1 12h${width - 2}v24H1Z`} fill="#363949" stroke="#939bad" strokeWidth="2" />
      <path d={`M6 17h${width - 12}v13H9v-6H6Z`} fill="#171b27" />
      <g className="psu-contacts" fill="#f1c77e">
        {Array.from({ length: contacts }, (_, i) => <rect key={i} x={9 + i * 5} y="18" width="2.8" height="9" rx=".5" />)}
      </g>
    </> : groups.map((count, index) => {
      const bodyWidth = count * 13 + 6;
      const x = index ? groups[0] * 13 + 6 + gap : 0;
      return <g key={index} className="psu-plug-piece" transform={`translate(${x} ${index ? 3 : 0})`}>
        {index === 0 && <rect x={bodyWidth / 2 - 6} y="4" width="12" height="7" rx="1.5" fill="#80899d" />}
        <rect x="1" y="10" width={bodyWidth - 2} height="31" rx="3" fill="#424958" stroke="#9ba3b6" strokeWidth="2" />
        <g className="psu-contacts" fill="#121723" stroke="#b7bed0" strokeWidth="1">
          {Array.from({ length: count * 2 }, (_, i) => <rect key={i} x={5 + (i % count) * 13}
            y={14 + Math.floor(i / count) * 13} width="9" height="9" rx="1.2" />)}
        </g>
      </g>;
    })}
  </svg>;
}

function RoutePhoto({ id }) {
  const photo = photos[id];
  return <ExpandableImage src={`./photos/${id}.webp`} fullSrc={photo.large ? `./photos/${photo.large}` : undefined}
    alt={photo.name} label={photo.name} caption={photo.caption} credit={photo} width={photo.width} height={photo.height} />;
}

export default function PowerRoutes() {
  const [work, setWork] = useState(0);
  const [connected, setConnected] = useState(true);
  const [selected, setSelected] = useState(0);
  const [practice, setPractice] = useState(() => linkedRouteMode()?.practice ?? false);
  const [guess, setGuess] = useState(null);
  const [solved, setSolved] = useState([]);
  const heading = useId();
  const questionId = useId();
  const question = useRef(null);
  const response = useRef(null);
  const advancing = useRef(false);
  const part = parts[selected];
  const connector = cables[part.cable];
  const voltage = connected ? part.voltage : 'سیمِ پریز جداست. پاور اکنون برق نمی‌رساند.';
  const right = guess === part.cable;
  const showCable = !practice || right;
  const watts = workloads[work].watts.map(load => connected ? load : 0);
  const total = watts.reduce((sum, load) => sum + load, 0);
  const answerText = !guess ? '' : right ? `راهش را پیدا کردی! ${voltage}` : `${cables[guess].hint} یک سیم دیگر را امتحان کن.`;

  useLayoutEffect(() => {
    if (advancing.current) {
      advancing.current = false;
      question.current?.focus({ preventScroll: true });
      question.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (guess) {
      response.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }, [selected, guess]);

  function choosePart(i) {
    setSelected(i);
    setGuess(null);
  }

  useEffect(() => {
    function followLink() {
      const mode = linkedRouteMode();
      if (mode) setPractice(mode.practice);
    }
    window.addEventListener('popstate', followLink);
    window.addEventListener('hashchange', followLink);
    return () => {
      window.removeEventListener('popstate', followLink);
      window.removeEventListener('hashchange', followLink);
    };
  }, []);

  function chooseMode(mode) {
    setPractice(mode.practice);
    const url = new URL(window.location.href);
    if (!url.hash && !url.searchParams.has('section')) {
      const previous = routeModes.find(item => item.practice === practice);
      window.history.replaceState({ ...window.history.state, bookReturnTo: previous.id }, '');
    }
    url.searchParams.delete('section');
    url.hash = mode.id;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
  }

  function answer(id) {
    setGuess(id);
    if (id === part.cable) setSolved(old => old.includes(selected) ? old : [...old, selected]);
  }

  function nextRound() {
    const next = parts.findIndex((_, i) => !solved.includes(i));
    if (next === -1) setSolved([]);
    advancing.current = true;
    choosePart(next === -1 ? 0 : next);
  }

  return (<>
    <section className="psu-bench" id="power-routes" aria-labelledby={heading}
      onFocus={event => { if (event.target === event.currentTarget) setPractice(false); }}
      data-book-aliases="برق پریز تا قطعه|مصرف قطعات|وات پاور|سیم برق کیس" data-book-terms="پاور منبع تغذیه توان وات برق سیم کابل کابل‌ها ساتا ATX CPU EPS PCI-E PCIe SATA PSU">
      <header>
        <h3 id={heading}>برق کدام قطعه را دنبال می‌کنی؟</h3>
        <p>«بازی سه‌بعدی» را بزن. کدام قطعه بیشتر برق می‌خواهد؟ روی آن بزن و سیمش را از پریز تا خودِ قطعه دنبال کن.</p>
      </header>
      <div className="psu-work">
        <div className="psu-jobs" role="group" aria-label="کار کامپیوتر">
          {workloads.map(({ label, Icon }, i) => <button key={label} type="button" aria-pressed={work === i} onClick={() => setWork(i)}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>)}
        </div>
        <div className="psu-meter">
          <div><span>توان همه‌ی قطعه‌ها روی هم</span><strong>{fa(total)} وات</strong></div>
          <div className="psu-load-bar" role="meter" aria-label="توانی که به قطعه‌ها می‌رسد" aria-valuemin={0} aria-valuemax={capacity}
            aria-valuenow={total} aria-valuetext={`${fa(total)} از ${fa(capacity)} وات`}>
            {watts.map((load, i) => <i key={parts[i].cable} style={{ width: `${100 * load / capacity}%`, backgroundColor: loadColors[i] }} />)}
          </div>
          <small>{connected ? `${fa(capacity - total)} وات تا سقفِ ۸۵۰ وات جا مانده.` : 'سیم برق جداست. هیچ‌کدام از قطعه‌ها برق نمی‌گیرد.'} وات نشان می‌دهد در هر ثانیه چقدر انرژی مصرف می‌شود. عددها نمونه‌اند.</small>
        </div>
      </div>
      <div className="psu-destinations" role="group" aria-label="قطعه و سهم آن از توان">
        {parts.map(({ group, Icon }, i) => <button key={group} type="button" aria-pressed={selected === i} onClick={() => { if (i !== selected) choosePart(i); }}>
          <Icon size={18} aria-hidden="true" /><span>{group}</span><small><i className="psu-swatch" style={{ background: loadColors[i] }} />{fa(watts[i])} وات</small>
        </button>)}
      </div>
      <div className="psu-modes" role="group" aria-label="روش بازی">
        {routeModes.map(mode => <button key={mode.id} id={mode.id} type="button" aria-pressed={practice === mode.practice}
          data-book-title={mode.title} data-book-aliases={mode.aliases} data-book-terms={mode.terms}
          onFocus={() => { if (linkedRouteMode()?.id === mode.id) setPractice(mode.practice); }}
          onClick={() => chooseMode(mode)}>
          <mode.Icon size={15} aria-hidden="true" />{mode.title}
        </button>)}
      </div>
      <div className="psu-power-control">
        <button type="button" className="psu-wall-switch" aria-pressed={connected} onClick={() => setConnected(value => !value)}>
          {connected ? <Unplug size={16} aria-hidden="true" /> : <PlugZap size={16} aria-hidden="true" />}
          {connected ? 'سیم برق را جدا کن' : 'سیم برق را وصل کن'}
        </button>
        <span role="status">{connected ? 'سیمِ پریز به پاور وصل است.' : 'سیم از پشت پاور جدا شد. به عددهای وات نگاه کن.'}</span>
      </div>
      <div className="psu-route" role="group" aria-label={'راه برق ' + part.name} data-powered={connected}>
        <div className="psu-station"><RoutePhoto id="extpower" /><strong>سیمِ پریز</strong><small>این سر به پشت پاور می‌رسد</small></div>
        <ArrowLeft size={21} aria-hidden="true" className="psu-arrow" />
        <div className="psu-station"><RoutePhoto id="psu-fixed-cables" /><strong>پاور</strong><small>{connected ? 'برق را برای قطعه‌ها آماده می‌کند' : 'برق ورودی قطع است'}</small></div>
        <ArrowLeft size={21} aria-hidden="true" className="psu-arrow" />
        <div className="psu-station psu-wire">
          <div className="psu-face">{showCable ? <ConnectorFace id={part.cable} /> : <CircleHelp size={35} aria-hidden="true" />}</div>
          <strong>{showCable ? connector.label : 'کدام سیم؟'}</strong>
          <small>{showCable ? part.size : 'از پایین انتخاب کن'}</small>
        </div>
        <ArrowLeft size={21} aria-hidden="true" className="psu-arrow" />
        <div className="psu-station"><RoutePhoto id={part.photo} /><strong>{part.name}</strong><small>{selected === 0 ? 'با رَم و فن‌ها' : 'کلِ قطعه'} · {fa(watts[selected])} وات</small></div>
      </div>
      {practice && <div className="psu-challenge">
        <div className="psu-question"><h4 id={questionId} ref={question} tabIndex={-1}>{'برای ' + part.name + ' کدام سیم را برمی‌داری؟'}</h4><span>{fa(solved.length)} از ۴ مسیر پیدا شده</span></div>
        <div className="psu-choices" role="group" aria-labelledby={questionId}>
          {Object.entries(cables).map(([id, cable]) => <Fragment key={id}>
            <button type="button" aria-pressed={guess === id} aria-label={cable.shape + '، ' + cable.code}
              onClick={() => answer(id)}>
              <ConnectorFace id={id} /><strong>{cable.shape}</strong><bdi dir="ltr">{cable.code}</bdi>
            </button>
            {guess === id && <div className="psu-response" ref={response}>
              <div className="psu-answer">{right && <Check size={17} aria-hidden="true" />}<span>{answerText}</span></div>
              {right && <button type="button" className="psu-next" onClick={nextRound}>
                {solved.length === parts.length ? <RotateCcw size={15} aria-hidden="true" /> : <ArrowLeft size={15} aria-hidden="true" />}
                {solved.length === parts.length ? 'تمرین از اول' : 'قطعه‌ی بعدی'}
              </button>}
            </div>}
          </Fragment>)}
        </div>
        <div className="sr-only" role="status">{answerText}</div>
      </div>}
      {showCable && <div className="psu-detail">
        <p>{part.detail} {!practice && voltage}</p>
        {photos[connector.photo] && <details key={connector.photo}>
          <summary>عکس نزدیک سرِ سیم</summary>
          <div className="psu-contact-photo"><RoutePhoto id={connector.photo} /></div>
        </details>}
      </div>}
    </section>
    <SataFileBench mains={connected} restoreMains={() => setConnected(true)} />
  </>);
}
