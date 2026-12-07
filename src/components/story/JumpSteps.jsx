import React, { useState } from 'react';
import { ArrowLeft, Keyboard, Cpu, MemoryStick, Monitor } from 'lucide-react';
import PartPhotos from '../PartPhotos';
import './jumpSteps.css';

const steps = [
  { title: 'ورودی', part: 'کیبورد', photo: 'keyboard', icon: Keyboard,
    question: 'خبرِ پرش از کجا می‌آید؟',
    text: 'پارسا کلید فاصله را فشار می‌دهد. کیبورد خبر می‌دهد که کدام کلید پایین رفته است. بازی از روی قانونش می‌فهمد که این کلید یعنی «بپر».',
    signal: 'کلید فاصله فشرده شد' },
  { title: 'پردازش', part: 'پردازنده', photo: 'cpu', icon: Cpu,
    question: 'خرگوش چقدر بالا می‌رود؟',
    text: 'پردازنده دستور بازی را اجرا می‌کند و جای بعدی خرگوش را حساب می‌کند. در آغاز پرش، هر بار آن را کمی بالاتر می‌برد. بعد نوبت پایین آمدن است.',
    signal: 'جای بعدی خرگوش حساب شد' },
  { title: 'حافظه', part: 'رم', photo: 'ram', icon: MemoryStick,
    question: 'بازی از کجا یادش می‌ماند خرگوش کجاست؟',
    text: 'تا بازی باز است، جای خرگوش و سنگ در رم می‌ماند. بازی برای کشیدن تصویر بعدی همین جای تازه را می‌خواند. برای همین خرگوش هر بار از اولِ راه شروع نمی‌کند.',
    signal: 'جای تازه در رم نگه داشته شد' },
  { title: 'خروجی', part: 'نمایشگر', photo: 'monitor', icon: Monitor,
    question: 'پارسا نتیجه را کجا می‌بیند؟',
    text: 'تصویرِ جای تازه‌ی خرگوش آماده می‌شود و نمایشگر آن را نشان می‌دهد. چند تصویر پشت سر هم، حرکت می‌سازند. اگر موقع فرود صدای «تاپ» هم پخش شود، آن صدا هم خروجی بازی است.',
    signal: 'تصویرِ پرش به نمایشگر رسید' },
];

export default function JumpSteps() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div className="jump-steps" id="jump-steps">
      <div className="jump-cards" role="group" aria-label="چهار مرحله‌ی یک پرش">
        {steps.map(({ title, part, photo, icon: Icon }, i) => (
          <article className="jump-card" data-current={i === active} key={photo}>
            <PartPhotos items={[photo]} />
            <button type="button" aria-controls="jump-step-detail" aria-pressed={i === active} onClick={() => setActive(i)}>
              <Icon size={18} aria-hidden="true" />
              <span><strong>{title}</strong><small>{part}</small></span>
              <span className="jump-index">{(i + 1).toLocaleString('fa-IR')}</span>
            </button>
          </article>
        ))}
      </div>
      <div id="jump-step-detail" className="jump-step-detail">
        <div aria-live="polite">
          <h4>{step.question}</h4>
          <p>{step.text}</p>
          <output>{step.signal}</output>
        </div>
        <button className="pw-ghost-btn" type="button" onClick={() => setActive((active + 1) % steps.length)}>
          {active === steps.length - 1 ? 'از ورودی شروع کن' : 'مرحله‌ی بعد'} <ArrowLeft size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
