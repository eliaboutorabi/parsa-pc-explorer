import React, { useState } from 'react';
import { Cloud, Flower2, Folder, FolderOpen, MemoryStick, Power, PowerOff, Save, Sun, Undo2 } from 'lucide-react';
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
    // Earlier editions saved only the three stamps.
    const stamps = Array.isArray(stored) ? stored : stored?.marks;
    const marks = tools.map(tool => tool.id).filter(id => Array.isArray(stamps) && stamps.includes(id));
    const strokes = Array.isArray(stored?.strokes) ? stored.strokes.filter(line =>
      Array.isArray(line) && line.length && line.every(point => Array.isArray(point) && point.length === 2 &&
        Number.isInteger(point[0]) && point[0] >= 0 && point[0] < 480 &&
        Number.isInteger(point[1]) && point[1] >= 0 && point[1] < 228)) : [];
    return { marks, strokes };
  } catch {
    return { marks: [], strokes: [] };
  }
}

export default function SavedDrawing() {
  const [saved, setSaved] = useState(readDrawing);
  const [powered, setPowered] = useState(true);
  const [working, setWorking] = useState(null);
  const [message, setMessage] = useState('');
  const fileOpen = working !== null;
  const changed = fileOpen && (tools.some(({ id }) => working.marks.includes(id) !== saved.marks.includes(id)) ||
    working.strokes.length !== saved.strokes.length || working.strokes.some((line, i) => line !== saved.strokes[i]));

  function openFile() {
    if (!powered || fileOpen) return;
    setWorking(saved);
    setMessage('یک نسخه از فایل به رم آمد. حالا روی نقاشیِ رم یک شکل بگذار.');
  }

  function edit(id) {
    setWorking(current => ({ ...current, marks: current.marks.includes(id)
      ? current.marks.filter(mark => mark !== id) : [...current.marks, id] }));
    setMessage('نقاشی روی میزِ رم عوض شد. به فایلِ اس‌اس‌دی هم نگاه کن.');
  }
  function save() {
    if (!changed) return;
    setSaved(working);
    try {
      localStorage.setItem(fileKey, JSON.stringify(working.strokes.length ? working : working.marks));
      setMessage('ذخیره شد. حالا هر دو نقاشی مثل هم هستند.');
    } catch {
      setMessage('در این آزمایش ذخیره شد. مرورگر این فایل را فقط تا وقتی صفحه باز است نگه می‌دارد.');
    }
  }
  function draw(line) {
    setWorking(current => current && { ...current, strokes: [...current.strokes, line] });
    setMessage('خط مدادت روی کاغذِ رم است. برای نگه داشتنش «ذخیره کن» را بزن.');
  }
  function undoLine() {
    if (!working?.strokes.length) return;
    setWorking(current => ({ ...current, strokes: current.strokes.slice(0, -1) }));
    setMessage('آخرین خط مداد از روی کاغذِ رم پاک شد.');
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
      prompt="نقاشی را از اس‌اس‌دی باز کن. با ماوس یا انگشت روی کاغذِ رم خط بکش یا یکی از شکل‌ها را بزن. بار اول پیش از ذخیره برقِ بازی را قطع کن. بار دوم اول ذخیره کن. کدام نقاشی می‌ماند؟">
      <div className="sketch-pair">
        <figure className="sketch-copy">
          <figcaption><MemoryStick size={19} aria-hidden="true" /> نقاشیِ باز در رم</figcaption>
          {fileOpen ? <SketchPicture {...working} onDraw={draw} /> : <div className="sketch-asleep" data-powered={powered}>
            {powered ? <MemoryStick size={26} aria-hidden="true" /> : <Power size={26} aria-hidden="true" />}
            {powered ? 'هنوز نقاشی را باز نکرده‌ای' : 'برق قطع است · رم خالی است'}
          </div>}
        </figure>
        <figure className="sketch-copy">
          <figcaption><Folder size={19} aria-hidden="true" /> فایلِ ذخیره‌شده در اس‌اس‌دی</figcaption>
          <button type="button" className="sketch-open-file" onClick={openFile} aria-disabled={!powered || fileOpen}>
            <SketchPicture {...saved} />
            <span><FolderOpen size={16} aria-hidden="true" />{fileOpen ? 'فایل باز است' : powered ? 'باز کردن نقاشی' : 'فایل روی اس‌اس‌دی مانده'}</span>
          </button>
        </figure>
      </div>
      <div className="sketch-controls">
        <div className="sketch-tools" role="group" aria-label="شکل‌های نقاشی">
          {tools.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" disabled={!fileOpen} aria-pressed={fileOpen && working.marks.includes(id)} onClick={() => edit(id)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
          <button type="button" disabled={!fileOpen} aria-disabled={!working?.strokes.length} onClick={undoLine}>
            <Undo2 size={16} aria-hidden="true" />پاک کردن خط آخر
          </button>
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
