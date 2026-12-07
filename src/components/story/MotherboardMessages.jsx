import React, { useRef, useState } from 'react';
import {
  ArrowLeft, Cable, Check, Cpu, FileImage, HardDrive, Image, Microchip,
  Monitor, Mouse, MousePointer2, RotateCcw, X,
} from 'lucide-react';
import PartPhotos from '../PartPhotos';
import { StoryGame } from './StoryGame';
import './motherboardMessages.css';

const paths = {
  mouse: {
    action: 'ماوس را تکان بده',
    outcome: 'نشانگر جابه‌جا می‌شود',
    Icon: Mouse,
    stages: [
      [Mouse, 'ماوس', 'پارسا ماوس را کمی به راست برد. حسگر زیر ماوس اندازه و جهت حرکت را پیدا کرد.'],
      [Microchip, 'چیپ‌ست', 'خبر حرکت از سیم USB به مادربرد رسید. چیپ‌ست این درگاه را به راهی وصل می‌کند که به پردازنده می‌رسد.'],
      [Cpu, 'پردازنده', 'ویندوز روی پردازنده کار می‌کند. خبر حرکت را می‌خواند و جای تازه‌ی نشانگر را حساب می‌کند.'],
      [Monitor, 'نمایشگر', 'نشانگر را ببین! روی صفحه به راست رفت. ماوس خبر حرکت را داد و ویندوز جای تازه را پیدا کرد.'],
    ],
    hint: 'پیام ماوس فقط اندازه و جهت حرکت را داشت. چه چیزی روی صفحه باید به راست برود؟',
  },
  photo: {
    action: 'عکس پارسا را باز کن',
    outcome: 'عکس باز می‌شود',
    Icon: FileImage,
    stages: [
      [HardDrive, 'اس‌اس‌دی', 'برنامه‌ی عکس از حافظه، فایل پارسا را خواست. اس‌اس‌دی داده‌های آن فایل را می‌خواند.'],
      [Microchip, 'چیپ‌ست', 'در کامپیوتر پارسا داده‌ها از کابل ساتا به چیپ‌ست می‌رسند. از راه مادربرد یک نسخه از داده‌های عکس در رَم جا می‌گیرد.'],
      [Cpu, 'پردازنده', 'برنامه روی پردازنده داده‌های عکس را از رَم می‌خواند و رنگ نقطه‌های عکس را پیدا می‌کند. کارت گرافیک در ساختن تصویر صفحه کمک می‌کند.'],
      [Monitor, 'نمایشگر', 'عکس روی نمایشگر پیدا شد! برنامه داده‌های فایل را خواند و تصویرش را نشان داد. فایل اصلی هنوز روی اس‌اس‌دی است.'],
    ],
    hint: 'این بار برنامه رنگ نقطه‌های یک فایل را پیدا کرده است. چه چیزی باید روی صفحه دیده شود؟',
  },
};

const roleCards = [
  {
    photo: 'socket', title: 'سوکت پردازنده',
    text: 'قاب فلزی و اهرم باریک کنارش را پیدا کن. قاب، پردازنده را نگه می‌دارد تا اتصال‌های کوچک زیر آن به مادربرد برسند. پردازنده از اینجا برق می‌گیرد و با رَم حرف می‌زند.',
  },
  {
    photo: 'pcie', title: 'شیار کارت گرافیک',
    text: <>کنار شیار بلند زرد در عکس نوشته‌اند <bdi dir="ltr">PCIe x16</bdi>. کارت گرافیک در شیاری از همین نوع جا می‌گیرد. برنامه از این راه دستورهای ساختن تصویر را به کارت می‌رساند.</>,
  },
  {
    photo: 'chipset', title: 'چیپ‌ست، رابط دستگاه‌ها',
    text: 'مربع تیره با نوشته‌ی اینتل را پیدا کن. این نمونه‌ای از تراشه‌ی رابط است. در مادربرد پارسا، ماوسِ USB و اس‌اس‌دیِ ساتا از راه چیپ‌ست با بقیه‌ی دستگاه حرف می‌زنند.',
  },
  {
    photo: 'battery', title: 'باتری ساعت',
    text: 'این باتری گرد هم‌اندازه‌ی یک سکه است. علامت «+» روی آن را پیدا کن. وقتی سیم برق کیس را از پریز می‌کشیم، باتری به ساعت کوچک مادربرد برق می‌دهد تا زمان را نگه دارد.',
  },
];

export function MotherboardRoles() {
  return (
    <section className="board-role-gallery" aria-labelledby="board-roles-title">
      <h4 id="board-roles-title">چهار جای مادربرد را از نزدیک ببین</h4>
      <ul>
        {roleCards.map(({ photo, title, text }) => (
          <li key={photo}>
            <PartPhotos items={[photo]} />
            <div><h5>{title}</h5><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const initial = { mouse: 0, photo: 0 };

export function MessageGame() {
  const [selected, setSelected] = useState(null);
  const [progress, setProgress] = useState(initial);
  const [wrong, setWrong] = useState(false);
  const actionsRef = useRef(null);
  const sourceRef = useRef(null);
  const step = progress[selected] || 0;
  const path = paths[selected || 'mouse'];
  const shown = step ? path.stages[step - 1] : null;
  const photoOpen = progress.photo === 4;
  const mouseMoved = progress.mouse === 4;

  function select(key) {
    setSelected(key);
    setWrong(false);
    setProgress(previous => ({ ...previous, [key]: previous[key] || 1 }));
  }

  function advance(next) {
    setWrong(false);
    setProgress(previous => ({ ...previous, [selected]: next }));
    requestAnimationFrame(() => actionsRef.current?.querySelector('button')?.focus({ preventScroll: true }));
  }

  function guess(key) {
    if (key === selected) advance(4);
    else setWrong(true);
  }

  function closePicture() {
    setProgress(previous => ({ ...previous, photo: 0 }));
    if (selected === 'photo') { setSelected(null); setWrong(false); }
    requestAnimationFrame(() => sourceRef.current?.focus({ preventScroll: true }));
  }

  return (
    <StoryGame name="messages" title="دو پیام روی مادربرد"
      prompt="ماوس را تکان بده یا عکس پارسا را باز کن. پیام را از یک قطعه تا قطعه‌ی بعدی دنبال کن و حدس بزن روی نمایشگر چه می‌بینی.">
      <div className="board-lab">
        <div className="board-controls">
          <div className="board-sources" role="group" aria-label="انتخاب کار پارسا">
            {Object.entries(paths).map(([key, item]) => (
              <button type="button" key={key} aria-pressed={selected === key}
                className={'board-source source-' + key} onClick={() => select(key)}>
                <item.Icon size={17} aria-hidden="true" />
                {item.action}
                {progress[key] === 4 && <><Check size={15} aria-hidden="true" /><span className="sr-only">پیام رسید</span></>}
              </button>
            ))}
          </div>
          <ol className="board-trace" aria-label="مسیر پیام روی مادربرد">
            {path.stages.map(([Icon, label], i) => (
              <li key={i} aria-current={step === i + 1 ? 'step' : undefined}
                className={i < step ? 'traced' : undefined}>
                <span>{i === 0 && !selected ? <Cable size={20} aria-hidden="true" /> : <Icon size={20} aria-hidden="true" />}</span>
                <strong>{i === 0 && !selected ? 'دستگاه' : label}</strong>
              </li>
            ))}
          </ol>
          <div className="board-reading" role="status" aria-atomic="true">
            {shown
              ? <><strong>{shown[1]}</strong><p>{shown[2]}</p>{wrong && <p className="board-hint">{path.hint}</p>}</>
              : <p>خبرِ حرکت از ماوس می‌آید و داده‌های عکس از حافظه. روی این نقشه می‌بینی چطور به پردازنده می‌رسند.</p>}
          </div>
          <div className="board-next-actions" ref={actionsRef}>
            {(step === 1 || step === 2) && (
              <button type="button" className="board-next" onClick={() => advance(step + 1)}>
                {step === 1 ? 'تا چیپ‌ست دنبال کن' : 'حالا پردازنده چه می‌کند؟'}<ArrowLeft size={15} aria-hidden="true" />
              </button>
            )}
            {step === 3 && (
              <fieldset className="board-guesses">
                <legend>روی نمایشگر چه تغییری می‌بینی؟</legend>
                {Object.entries(paths).map(([key, item]) => (
                  <button type="button" key={key} onClick={() => guess(key)}>{item.outcome}</button>
                ))}
              </fieldset>
            )}
            {step === 4 && (
              <button type="button" className="board-replay" onClick={() => advance(1)}>
                <RotateCcw size={15} aria-hidden="true" /> این پیام را دوباره دنبال کن
              </button>
            )}
          </div>
        </div>

        <div className="board-display">
          <div className="board-screen">
            <div className="board-screen-bar"><Monitor size={15} aria-hidden="true" /> نمایشگر پارسا</div>
            <div className="board-screen-desktop">
              <button type="button" className="board-file" ref={sourceRef}
                aria-label="فایل عکس پارسا را دنبال کن" onClick={() => select('photo')}>
                <FileImage size={28} aria-hidden="true" /><span>عکس پارسا</span>
              </button>
              {photoOpen && (
                <figure className="board-photo-window">
                  <figcaption><span><Image size={12} aria-hidden="true" /> عکس پارسا</span>
                    <button type="button" onClick={closePicture} aria-label="بستن عکس پارسا"><X size={14} /></button>
                  </figcaption>
                  <img src="./illustrations/previews/parsa-and-robot-512.webp" alt="پارسا کنار ربات و کامپیوترش" width="512" height="560" />
                </figure>
              )}
              <MousePointer2 aria-hidden="true" className={'board-pointer' + (mouseMoved ? ' moved' : '')} />
            </div>
          </div>
          <div className="board-display-foot" aria-hidden="true" />
        </div>
      </div>
    </StoryGame>
  );
}
