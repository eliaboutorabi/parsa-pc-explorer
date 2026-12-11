import React from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { StoryGame, fa } from './StoryGame';
import { useGraphicsCheckpoint } from '../labs/useGraphicsCheckpoint';
import './pixelHeart.css';

const HEART = ['01010', '11111', '11111', '01110', '00100'];
const COLS = 13;
const ROWS = 7;
const START = 4;
const MAX = COLS - HEART[0].length;
const FIRST = { before: START, now: START, steps: 0, trace: true };

function validFrame(saved) {
  const position = value => Number.isInteger(value) && value >= 0 && value <= MAX;
  return saved && position(saved.before) && position(saved.now) &&
    Number.isSafeInteger(saved.steps) && saved.steps >= 0 && typeof saved.trace === 'boolean' &&
    (saved.steps ? Math.abs(saved.now - saved.before) === 1 : saved.now === START && saved.before === START);
}

function isRed(index, position) {
  return HEART[Math.floor(index / COLS) - 1]?.[index % COLS - position] === '1';
}

function Frame({ position, previous, label, trace }) {
  return (
    <figure className="heart-frame">
      <figcaption>{label}</figcaption>
      <div className="heart-screen" dir="ltr" aria-hidden="true">
        {Array.from({ length: ROWS * COLS }, (_, index) => {
          const red = isRed(index, position);
          const changed = trace && isRed(index, previous) !== red;
          return <span key={index} className={`heart-pixel${red ? ' lit' : ''}${changed ? ' changed' : ''}`}/>;
        })}
      </div>
    </figure>
  );
}

export default function PixelHeart() {
  const [frame, setFrame] = useGraphicsCheckpoint('moving-heart', FIRST, validFrame);
  const changed = Array.from({ length: COLS * ROWS }, (_, i) => i)
    .filter(i => !isRed(i, frame.before) && isRed(i, frame.now)).length;

  function move(delta) {
    setFrame(old => {
      const next = old.now + delta;
      return next < 0 || next > MAX ? old : { ...old, before: old.now, now: next, steps: old.steps + 1 };
    });
  }

  function handleArrows(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  return (
    <StoryGame name="pixel-heart" title="قلب پیکسلی را یک خانه ببر"
      prompt="دو تصویرِ پشت سر هم را ببین. قلب را یک قدم به چپ یا راست ببر. کدام خانه‌ها عوض شدند؟">
      <div>
        <div className="heart-frames">
          <Frame position={frame.before} label="قبل از قدم" />
          <Frame position={frame.now} previous={frame.before} trace={frame.trace} label="حالا" />
        </div>
        <div className="heart-controls">
          <div className="heart-arrows" dir="ltr" role="group" aria-label="حرکت قلب" onKeyDown={handleArrows}>
            <button type="button" onClick={() => move(-1)} aria-disabled={frame.now === 0}><ArrowLeft size={17} aria-hidden="true"/>چپ</button>
            <button type="button" onClick={() => move(1)} aria-disabled={frame.now === MAX}>راست<ArrowRight size={17} aria-hidden="true"/></button>
          </div>
          <label><input type="checkbox" checked={frame.trace} onChange={e => {
            const trace = e.target.checked;
            setFrame(old => ({ ...old, trace }));
          }} />نشان دادن خانه‌های عوض‌شده</label>
          <button type="button" className="heart-restart" onClick={() => setFrame(FIRST)}><RotateCcw size={15} aria-hidden="true"/>از اول</button>
        </div>
      </div>
      <output>{frame.steps
        ? `قلب به ${frame.now > frame.before ? 'راست' : 'چپ'} رفت. ${fa(changed)} خانه قرمز شد و ${fa(changed)} خانه به رنگ زمینه برگشت.`
        : 'الان هر دو تصویر یکی است. با دکمه‌ها یا کلیدهای چپ و راست یک قدم برو.'}</output>
      {frame.trace && <p className="heart-legend"><span><i className="heart-dot"/>تازه قرمز شده</span><span><i className="heart-gap"/>به رنگ زمینه برگشته</span></p>}
    </StoryGame>
  );
}
