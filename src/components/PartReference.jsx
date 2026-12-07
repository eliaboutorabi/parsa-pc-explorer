import React from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { PC_PARTS } from '../data/pcEducationData';
import './partReference.css';

const parts = {
  case: ['کیس', 'خانه‌ی قطعه‌های کامپیوتر'],
  motherboard: ['مادربرد', 'راه ارتباط بین قطعه‌ها'],
  cpu: ['پردازنده', 'اجرای دستورهای بازی'],
  cpu_cooler: ['خنک‌کننده', 'دور کردن گرما از پردازنده'],
  ram: ['رم', 'نگه داشتن کارهای همین لحظه'],
  gpu: ['کارت گرافیک', 'ساختن تصویر روی نمایشگر'],
  ssd: ['اس‌اس‌دی', 'نگهداری فایل‌ها بعد از خاموشی'],
  psu: ['پاور', 'رساندن برق مناسب به قطعه‌ها'],
  case_fans: ['فن‌های کیس', 'گرداندن هوا درون کیس'],
  cables: ['کابل‌ها', 'بردن برق و پیام به قطعه‌ها'],
};

export function partName(id) {
  return parts[id][0];
}

export function PartReference({ onSelect, onClose, onKeyDown, panelRef }) {
  return (
    <aside id="part-reference" className="pw-cheatsheet-panel part-reference" ref={panelRef} onKeyDown={onKeyDown} aria-label="شناسنامهٔ قطعه‌ها">
      <div className="pw-side-panel-hdr">
        <div><strong>شناسنامهٔ قطعه‌ها</strong><span>یک قطعه را انتخاب کن تا مدلش را بچرخانی.</span></div>
        <button type="button" className="pw-icon-btn" onClick={onClose} aria-label="بستن شناسنامه"><X size={17} /></button>
      </div>
      <div className="part-reference-list">
        {PC_PARTS.map(part => (
          <button key={part.id} id={'reference-' + part.id} className="part-reference-row" type="button" onClick={() => onSelect(part.id)}>
            <span className="part-reference-thumb"><img src={`./parts/${part.id}.webp`} alt="" width="320" height="256" /></span>
            <span className="part-reference-description">
              <strong>{partName(part.id)}</strong>
              <span>{parts[part.id][1]}</span>
            </span>
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
    </aside>
  );
}
