import React, { useState } from 'react';
import { Cloud, Flower2, Folder, FolderOpen, MemoryStick, Power, PowerOff, Save, Sun } from 'lucide-react';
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
  const [powered, setPowered] = useState(true);
  const [working, setWorking] = useState(null);
  const [message, setMessage] = useState('');
  const fileOpen = working !== null;
  const changed = fileOpen && tools.some(({ id }) => working.includes(id) !== saved.includes(id));

  function openFile() {
    if (!powered || fileOpen) return;
    setWorking(saved);
    setMessage('یک نسخه از فایل به رم آمد. حالا روی نقاشیِ رم یک شکل بگذار.');
  }

  function edit(id) {
    setWorking(current => current.includes(id) ? current.filter(mark => mark !== id) : [...current, id]);
    setMessage('نقاشی روی میزِ رم عوض شد. به فایلِ اس‌اس‌دی هم نگاه کن.');
  }
  function save() {
    if (!changed) return;
    setSaved(working);
    try {
      localStorage.setItem(fileKey, JSON.stringify(working));
      setMessage('ذخیره شد. حالا هر دو نقاشی مثل هم هستند.');
    } catch {
      setMessage('در این آزمایش ذخیره شد. مرورگر این فایل را فقط تا وقتی صفحه باز است نگه می‌دارد.');
    }
  }
  function switchPower() {
    setPowered(!powered);
    setWorking(null);
    if (powered) {
      setMessage(changed ? 'برق قطع شد. تغییرهایی که ذخیره نکردی از رم پاک شدند. روی اس‌اس‌دی هنوز نقاشیِ قبلی را می‌بینی.'
        : 'برق قطع شد. رم خالی است. فایلِ روی اس‌اس‌دی هنوز هست.');
    } else setMessage('کامپیوتر روشن شد. برای آوردن نقاشی به رم، «باز کردن نقاشی» را بزن.');
  }
  return (
    <StoryGame name="saved-drawing" title="خورشیدت بعد از خاموشی می‌ماند؟"
      searchAliases="ذخیره نقاشی|نقاشی در رم|فایل نقاشی|نقاشی بعد از خاموشی"
      prompt="نقاشی را از اس‌اس‌دی باز کن و یک شکل به آن اضافه کن. بار اول پیش از ذخیره برقِ بازی را قطع کن. بار دوم اول ذخیره کن. وقتی فایل را دوباره باز می‌کنی، چه فرقی می‌بینی؟">
      <div className="sketch-pair">
        <figure className="sketch-copy">
          <figcaption><MemoryStick size={19} aria-hidden="true" /> نقاشیِ باز در رم</figcaption>
          {fileOpen ? <SketchPicture marks={working} /> : <div className="sketch-asleep" data-powered={powered}>
            {powered ? <MemoryStick size={26} aria-hidden="true" /> : <Power size={26} aria-hidden="true" />}
            {powered ? 'هنوز نقاشی را باز نکرده‌ای' : 'برق قطع است · رم خالی است'}
          </div>}
        </figure>
        <figure className="sketch-copy">
          <figcaption><Folder size={19} aria-hidden="true" /> فایلِ ذخیره‌شده در اس‌اس‌دی</figcaption>
          <button type="button" className="sketch-open-file" onClick={openFile} aria-disabled={!powered || fileOpen}>
            <SketchPicture marks={saved} />
            <span><FolderOpen size={16} aria-hidden="true" />{fileOpen ? 'فایل باز است' : powered ? 'باز کردن نقاشی' : 'فایل روی اس‌اس‌دی مانده'}</span>
          </button>
        </figure>
      </div>
      <div className="sketch-controls">
        <div className="sketch-tools" role="group" aria-label="شکل‌های نقاشی">
          {tools.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" disabled={!fileOpen} aria-pressed={fileOpen && working.includes(id)} onClick={() => edit(id)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        <div className="sketch-file-actions">
          <button type="button" disabled={!fileOpen} aria-disabled={!changed} onClick={save}><Save size={16} aria-hidden="true" />ذخیره کن</button>
          <button type="button" onClick={switchPower}>{powered ? <PowerOff size={16} aria-hidden="true" /> : <Power size={16} aria-hidden="true" />}{powered ? 'برق را قطع کن' : 'کامپیوتر را روشن کن'}</button>
        </div>
      </div>
      <p className="sketch-status" role="status">{message || 'فایلِ خانه و درخت روی اس‌اس‌دی است. «باز کردن نقاشی» را بزن.'}</p>
    </StoryGame>
  );
}
