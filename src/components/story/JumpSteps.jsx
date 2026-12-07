import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUp, Cpu, Footprints, Keyboard, MemoryStick, Monitor, RotateCcw } from 'lucide-react';
import PartPhotos from '../PartPhotos';
import { fa, StoryGame } from './StoryGame';
import './jumpSteps.css';

const steps = [
  { id: 'jump-input', title: 'ورودی', part: 'کیبورد', photo: 'keyboard', icon: Keyboard,
    question: 'خبرِ پرش از کجا می‌آید؟',
    text: 'برای پرش روی دکمه بزن. با کیبورد هم می‌شود. با کلید تب به دکمه برس و فاصله را بزن. بازی خبرِ فشرده شدن دکمه را می‌گیرد.' },
  { id: 'jump-processing', title: 'پردازش', part: 'پردازنده', photo: 'cpu', icon: Cpu,
    question: 'خانه‌ی بعدی کدام است؟',
    text: 'قانون این بازی ساده است. با هر پرش، خرگوش یک خانه جلو می‌رود. پردازنده شماره‌ی خانه‌ی قبلی را می‌خواند و یکی به آن اضافه می‌کند.' },
  { id: 'jump-memory', title: 'حافظه', part: 'رم', photo: 'ram', icon: MemoryStick,
    searchTitle: 'حافظه‌ی کوتاه‌مدت خرگوش', terms: 'رم کوتاه مدت خانه خرگوش short-term memory',
    aliases: 'حافظه کوتاه مدت|حافظه‌ی کوتاه‌مدت|رم خرگوش|short term memory|short-term memory',
    question: 'بازی از کجا جای خرگوش را یادش می‌ماند؟',
    text: 'شماره‌ی خانه‌ی تازه در رم می‌ماند. وقتی دوباره دکمه را بزنی، بازی از همان شماره شروع می‌کند. در خانه‌ی آخر، «از اول» خرگوش را به صفر برمی‌گرداند.' },
  { id: 'jump-output', title: 'خروجی', part: 'نمایشگر', photo: 'monitor', icon: Monitor,
    question: 'نتیجه‌ی این پرش را کجا می‌بینی؟',
    text: 'بازی خرگوش را در خانه‌ی تازه می‌کشد. نمایشگر این تصویر را به تو نشان می‌دهد. ردِ پا روی خانه‌هایی می‌ماند که خرگوش از آن‌ها گذشته است.' },
];

const start = { from: 0, to: 0, source: '' };
const houses = [0, 1, 2, 3];

function linkedStep() {
  const target = window.location.hash.slice(1) || new URLSearchParams(window.location.search).get('section');
  if (target === 'jump-steps' || target === 'play-landing' || target === 'part-1') return 0;
  return steps.findIndex(step => step.id === target);
}

export default function JumpSteps() {
  const [active, setActive] = useState(() => Math.max(0, linkedStep()));
  const [hop, setHop] = useState(start);
  const step = steps[active];
  const finished = hop.to === houses.length - 1;

  useEffect(() => {
    function followLink() {
      const index = linkedStep();
      if (index >= 0) setActive(index);
    }
    window.addEventListener('hashchange', followLink);
    window.addEventListener('popstate', followLink);
    return () => {
      window.removeEventListener('hashchange', followLink);
      window.removeEventListener('popstate', followLink);
    };
  }, []);

  function chooseStep(index) {
    setActive(index);
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = steps[index].id;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
  }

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
    <div className="jump-steps" id="jump-steps" onFocus={event => {
      // Search and browser history focus their destination after updating the address.
      if (event.target.id === (window.location.hash.slice(1) || 'jump-steps')) {
        const index = linkedStep();
        if (index >= 0) setActive(index);
      }
    }}>
      <div className="jump-cards" role="group" aria-label="چهار کار در یک پرش">
        {steps.map(({ id, title, part, photo, icon: Icon, searchTitle, terms, aliases }, i) => (
          <article className="jump-card" data-current={i === active} key={id} id={id} tabIndex="-1"
            aria-labelledby={id + '-label'}
            data-book-title={searchTitle} data-book-terms={terms} data-book-aliases={aliases}>
            <PartPhotos items={[photo]} />
            <button type="button" id={id + '-label'} aria-controls="jump-step-detail" aria-pressed={i === active} onClick={() => chooseStep(i)}>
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
          <button className="pw-ghost-btn" type="button" onClick={() => chooseStep((active + 1) % steps.length)}>
            {active === steps.length - 1 ? 'برگشت به ورودی' : 'کارت بعدی'} <ArrowLeft size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
