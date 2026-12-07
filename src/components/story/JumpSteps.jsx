import React, { useState } from 'react';
import { ArrowLeft, ArrowUp, Cpu, Footprints, Keyboard, MemoryStick, Monitor, RotateCcw } from 'lucide-react';
import PartPhotos from '../PartPhotos';
import { fa, StoryGame } from './StoryGame';
import './jumpSteps.css';

const steps = [
  { title: 'ورودی', part: 'کیبورد', photo: 'keyboard', icon: Keyboard,
    question: 'خبرِ پرش از کجا می‌آید؟',
    text: 'برای پرش روی دکمه بزن. با کیبورد هم می‌شود. با کلید تب به دکمه برس و فاصله را بزن. بازی خبرِ فشرده شدن دکمه را می‌گیرد.' },
  { title: 'پردازش', part: 'پردازنده', photo: 'cpu', icon: Cpu,
    question: 'خانه‌ی بعدی کدام است؟',
    text: 'قانون این بازی ساده است. با هر پرش، خرگوش یک خانه جلو می‌رود. پردازنده شماره‌ی خانه‌ی قبلی را می‌خواند و یکی به آن اضافه می‌کند.' },
  { title: 'حافظه', part: 'رم', photo: 'ram', icon: MemoryStick,
    question: 'بازی از کجا جای خرگوش را یادش می‌ماند؟',
    text: 'شماره‌ی خانه‌ی تازه در رم می‌ماند. وقتی دوباره دکمه را بزنی، بازی از همان شماره شروع می‌کند. در خانه‌ی آخر، «از اول» خرگوش را به صفر برمی‌گرداند.' },
  { title: 'خروجی', part: 'نمایشگر', photo: 'monitor', icon: Monitor,
    question: 'نتیجه‌ی این پرش را کجا می‌بینی؟',
    text: 'بازی خرگوش را در خانه‌ی تازه می‌کشد. نمایشگر این تصویر را به تو نشان می‌دهد. ردِ پا روی خانه‌هایی می‌ماند که خرگوش از آن‌ها گذشته است.' },
];

const start = { from: 0, to: 0, source: '' };
const houses = [0, 1, 2, 3];

export default function JumpSteps() {
  const [active, setActive] = useState(0);
  const [hop, setHop] = useState(start);
  const step = steps[active];
  const finished = hop.to === houses.length - 1;

  function advance(source) {
    setHop(last => last.to === houses.length - 1 ? start : { from: last.to, to: last.to + 1, source });
  }

  const readings = [
    hop.source || 'هنوز فرمان پرش نرسیده است.',
    hop.source ? `خانه‌ی ${fa(hop.from)} به‌علاوه‌ی یک شد خانه‌ی ${fa(hop.to)}.` : 'هنوز پرشی برای حساب کردن نداریم.',
    `رم شماره‌ی ${fa(hop.to)} را برای جای خرگوش نگه داشته است.`,
    `روی صفحه، خرگوش در خانه‌ی ${fa(hop.to)} دیده می‌شود.`,
  ];

  return (
    <div className="jump-steps" id="jump-steps">
      <div className="jump-cards" role="group" aria-label="چهار کار در یک پرش">
        {steps.map(({ title, part, photo, icon: Icon }, i) => (
          <article className="jump-card" data-current={i === active} key={photo}>
            <PartPhotos items={[photo]} />
            <button type="button" aria-controls="jump-step-detail" aria-pressed={i === active} onClick={() => setActive(i)}>
              <Icon size={18} aria-hidden="true" />
              <span><strong>{title}</strong><small>{part}</small></span>
              <span className="jump-index">{fa(i + 1)}</span>
            </button>
          </article>
        ))}
      </div>
      <div className="jump-workbench">
        <StoryGame name="landing" title="رد پای خرگوش"
          prompt="یک خانه بپر. بعد یکی از چهار کارت بالا را انتخاب کن تا ببینی آن قطعه در پرشِ تو چه کرد.">
          <div className="jump-footpath" dir="ltr" role="img" aria-label={'خرگوش در خانه‌ی ' + fa(hop.to)}>
            {houses.map(i => (
              <span key={i} className={i === hop.to ? 'is-here' : ''} aria-hidden="true">
                <span>{i === hop.to ? '🐇' : i < hop.to ? <Footprints size={16} /> : '·'}</span>
                <b>{fa(i)}</b>
              </span>
            ))}
          </div>
          <button type="button" className="jump-advance"
            onKeyDown={e => {
              if (![' ', 'Enter'].includes(e.key)) return;
              e.preventDefault();
              if (!e.repeat) advance(e.key === ' ' ? 'کلید فاصله فشرده شد.' : 'کلید ورود فشرده شد.');
            }}
            onClick={e => advance(e.detail ? 'فرمان پرش با لمس یا کلیک رسید.' : 'دکمه‌ی پرش فشرده شد.')}>
            {finished ? <RotateCcw size={16} /> : <ArrowUp size={16} />}
            {finished ? 'از اول' : 'یک خانه بپر'}
          </button>
        </StoryGame>
        <div id="jump-step-detail" className="jump-step-detail">
          <div aria-live="polite">
            <h4>{step.question}</h4>
            <p>{step.text}</p>
            <output>{readings[active]}</output>
          </div>
          <button className="pw-ghost-btn" type="button" onClick={() => setActive((active + 1) % steps.length)}>
            {active === steps.length - 1 ? 'برگشت به ورودی' : 'کارت بعدی'} <ArrowLeft size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
