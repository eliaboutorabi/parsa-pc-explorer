import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Cable, Check, Cpu, FileImage, HardDrive, Image, Microchip,
  MemoryStick, Monitor, Mouse, MousePointer2, RotateCcw, Star, X,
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
  score: {
    action: 'یک ستاره به امتیاز اضافه کن',
    outcome: 'امتیاز بیشتر می‌شود',
    Icon: Star,
    stages: [
      [Cpu, 'پردازنده', 'در این بازی امتیاز پارسا چهار است و در رَم نگه داشته شده. پردازنده برای اضافه کردن یک ستاره، اول امتیاز قبلی را از رَم می‌خواهد.'],
      [MemoryStick, 'رَم', 'رَم عدد چهار را از راه اتصالش به پردازنده می‌فرستد. حالا پردازنده یک نسخه از چهار را برای حساب کردن دارد.'],
      [Cpu, 'پردازنده', 'پردازنده یک ستاره به چهار ستاره اضافه می‌کند. جواب پنج است. در این نمونه امتیاز تازه را هم در رَم می‌نویسد.'],
      [Monitor, 'نمایشگر', 'به شمارندهٔ ستاره‌ها نگاه کن. کارت گرافیک تصویر امتیاز تازه را ساخته و نمایشگر حالا پنج ستاره نشان می‌دهد.'],
    ],
    hint: 'پیش از این چهار ستاره داشتی و یکی هم گرفتی. کدام چیز روی نمایشگر باید عوض شود؟',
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

const initial = { mouse: 0, photo: 0, score: 0 };

export function MessageGame() {
  const [selected, setSelected] = useState(null);
  const [progress, setProgress] = useState(initial);
  const [wrong, setWrong] = useState(false);
  const actionsRef = useRef(null);
  const sourceRef = useRef(null);
  const pendingFocus = useRef(null);
  const step = progress[selected] || 0;
  const path = paths[selected || 'mouse'];
  const shown = step ? path.stages[step - 1] : null;
  const photoOpen = progress.photo === 4;
  const mouseMoved = progress.mouse === 4;

  useLayoutEffect(() => {
    const target = pendingFocus.current === 'file' ? sourceRef.current
      : pendingFocus.current === 'action' ? actionsRef.current?.querySelector('button') : null;
    pendingFocus.current = null;
    target?.focus({ preventScroll: true });
  }, [selected, step, photoOpen]);

  function select(key) {
    pendingFocus.current = null;
    setSelected(key);
    setWrong(false);
    setProgress(previous => ({ ...previous, [key]: previous[key] || 1 }));
  }

  function advance(next) {
    pendingFocus.current = 'action';
    setWrong(false);
    setProgress(previous => ({ ...previous, [selected]: next }));
  }

  function guess(key) {
    if (key === selected) advance(4);
    else setWrong(true);
  }

  function closePicture() {
    pendingFocus.current = 'file';
    setProgress(previous => ({ ...previous, photo: 0 }));
    if (selected === 'photo') { setSelected(null); setWrong(false); }
  }

  return (
    <StoryGame name="messages" title="پیام‌ها را روی مادربرد دنبال کن"
      searchTitle="مسیر پیام روی مادربرد" searchAliases="مسیر امتیاز رم پردازنده ماوس عکس چیپ‌ست RAM CPU"
      prompt="یکی از سه کار را انتخاب کن. پیام را از یک قطعه تا قطعهٔ بعدی دنبال کن و پیش‌بینی کن روی نمایشگر چه چیزی عوض می‌شود.">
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
                <strong>{selected ? label : ['آغاز', 'راه پیام', 'پردازش', 'نتیجه'][i]}</strong>
              </li>
            ))}
          </ol>
          {selected === 'score' &&
            <div className="board-score-registers" role="group" aria-label="جای امتیاز بازی">
              <span><MemoryStick size={17} aria-hidden="true" />امتیاز در رَم <b data-score-ram>{step < 3 ? '۴' : '۵'}</b></span>
              <span><Cpu size={17} aria-hidden="true" />عدد در پردازنده <b data-score-cpu>{step === 1 ? '—' : step === 2 ? '۴' : '۵'}</b></span>
            </div>}
          <div className="board-reading" role="status" aria-atomic="true">
            {shown
              ? <><strong>{shown[1]}</strong><p>{shown[2]}</p>{wrong && <p className="board-hint">{path.hint}</p>}</>
              : <p>خبر حرکت از ماوس می‌آید، فایل عکس روی اس‌اس‌دی است و امتیاز این بازی در رَم مانده است. برای دنبال کردن امتیاز، ستاره را انتخاب کن و به عدد داخل رَم نگاه کن.</p>}
          </div>
          <div className="board-next-actions" ref={actionsRef}>
            {(step === 1 || step === 2) && (
              <button type="button" className="board-next" onClick={() => advance(step + 1)}>
                {step === 1 ? `تا ${path.stages[1][1]} دنبال کن` : 'حالا پردازنده چه می‌کند؟'}<ArrowLeft size={15} aria-hidden="true" />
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
              {progress.score > 0 &&
                <div className="board-score-window" aria-label="شمارندهٔ ستاره‌ها">
                  <span>ستاره‌های پارسا</span>
                  <strong data-score-display>{progress.score === 4 ? '۵' : '۴'}</strong>
                  <span className="board-score-stars" aria-hidden="true">
                    {Array.from({ length: progress.score === 4 ? 5 : 4 }, (_, i) => <Star key={i} size={12} />)}
                  </span>
                </div>}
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
