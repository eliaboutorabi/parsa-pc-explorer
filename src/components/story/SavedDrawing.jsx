import React, { useState } from 'react';
import { Cloud, Flower2, Folder, MemoryStick, Power, PowerOff, Save, Sun } from 'lucide-react';
import { StoryGame } from './StoryGame';
import SketchPicture from './SketchPicture';
import './savedDrawing.css';

const fileKey = 'parsa-drawing-file-v1';
const tools = [
  { id: 'sun', label: 'خورشید', icon: Sun },
  { id: 'cloud', label: 'ابر', icon: Cloud },
  { id: 'flowers', label: 'گل', icon: Flower2 },
];
function readDrawing() {
  try {
    const stored = JSON.parse(localStorage.getItem(fileKey));
    return tools.map(tool => tool.id).filter(id => Array.isArray(stored) && stored.includes(id));
  } catch {
    return [];
  }
}

export default function SavedDrawing() {
  const [saved, setSaved] = useState(readDrawing);
  const [working, setWorking] = useState(saved);
  const [message, setMessage] = useState('');
  const on = working !== null;
  const changed = on && tools.some(({ id }) => working.includes(id) !== saved.includes(id));

  function edit(id) {
    setWorking(current => current.includes(id) ? current.filter(mark => mark !== id) : [...current, id]);
    setMessage('نقاشی روی میزِ رم عوض شد. به فایلِ اس‌اس‌دی هم نگاه کن.');
  }
  function save() {
    setSaved(working);
    try {
      localStorage.setItem(fileKey, JSON.stringify(working));
      setMessage('ذخیره شد. حالا هر دو نقاشی مثل هم هستند.');
    } catch {
      setMessage('در این آزمایش ذخیره شد. مرورگر این فایل را فقط تا وقتی صفحه باز است نگه می‌دارد.');
    }
  }
  function switchPower() {
    setWorking(on ? null : saved);
    setMessage(on ? 'برق قطع شد. رم خالی است. فایلِ روی اس‌اس‌دی هنوز هست.' : 'فایل دوباره باز شد. یک نسخه از نقاشیِ ذخیره‌شده به رم آمد.');
  }
  return (
    <StoryGame name="saved-drawing" title="خورشیدت بعد از خاموشی می‌ماند؟"
      prompt="یکی از شکل‌ها را بزن تا نقاشی‌ات عوض شود. بار اول پیش از ذخیره برقِ بازی را قطع کن و دوباره روشنش کن. بار دوم اول ذخیره کن. چه فرقی می‌بینی؟">
      <div className="sketch-pair">
        <figure className="sketch-copy">
          <figcaption><MemoryStick size={19} aria-hidden="true" /> نقاشیِ باز در رم</figcaption>
          {on ? <SketchPicture marks={working} /> : <div className="sketch-asleep"><Power size={26} aria-hidden="true" />رم خالی است</div>}
        </figure>
        <figure className="sketch-copy">
          <figcaption><Folder size={19} aria-hidden="true" /> فایلِ ذخیره‌شده در اس‌اس‌دی</figcaption>
          <SketchPicture marks={saved} />
        </figure>
      </div>
      <div className="sketch-controls">
        <div className="sketch-tools" role="group" aria-label="شکل‌های نقاشی">
          {tools.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" disabled={!on} aria-pressed={on && working.includes(id)} onClick={() => edit(id)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        <div className="sketch-file-actions">
          <button type="button" disabled={!changed} onClick={save}><Save size={16} aria-hidden="true" />ذخیره کن</button>
          <button type="button" onClick={switchPower}>{on ? <PowerOff size={16} aria-hidden="true" /> : <Power size={16} aria-hidden="true" />}{on ? 'برق را قطع کن' : 'روشن کن و فایل را باز کن'}</button>
        </div>
      </div>
      <p className="sketch-status" role="status">{message || 'هر دو تصویر یک خانه را نشان می‌دهند. شکل‌های دلخواهت را به تصویرِ رم اضافه کن.'}</p>
    </StoryGame>
  );
}
