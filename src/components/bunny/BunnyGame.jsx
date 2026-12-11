import React, { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowUp,
  Backpack,
  ChevronDown,
  Cpu,
  Hand,
  StepForward,
  Grid2X2,
  HardDrive,
  Keyboard,
  MemoryStick,
  Monitor,
  NotebookPen,
  Power,
  Save,
  Play,
  Rabbit,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import CenteredSelect from '../CenteredSelect';
import Meadow from './Meadow';
import PixelLens from './PixelLens';
import { HOP_FRAMES, TRAIL, checkpointStars, jump, newRun, pointsOnJump, position, tick } from './trail';
import './bunny.css';

const lessons = {
  trail: ['پرش خرگوش', 'اول «ضربه روی میز» را بزن. خرگوش تکان خورد؟ بعد «بپر» را بزن. بلندی پرش را با جای ستاره جور کن تا در راه کلبه ستاره بگیری.'],
  gate: [
    'قانون پرش را امتحان کن',
    'وقتی خرگوش در هواست، دوباره «بپر» را بزن. برای یک پرش تازه، هم فرمان لازم است و هم پای خرگوش باید روی زمین باشد.',
  ],
  board: [
    'یک پیام را دنبال کن',
    'دکمه‌ی پرش را بزن. پایین بازی ببین چه پیامی رسید، کدام عدد عوض شد و خرگوش کجا دیده شد.',
  ],
  score: [
    'ستاره‌های خرگوش را بشمار',
    'اول عدد ۵ را کنار ستاره‌ی بالای بازی ببین. با پرش میانه از دو سنگ اول بگذر. بعد از هر پرش به جمع زیر بازی نگاه کن. در کدام پرش یک امتیاز گرفتی؟',
  ],
  memory: [
    'بازی خرگوش را ذخیره کن',
    'از یک سنگ بپر و جایت را ذخیره کن. پرچم بنفش کجا ماند؟ یک سنگ دیگر جلو برو و برق بازی را قطع کن. بعد از روشن کردن، از روی نشان برگرد.',
  ],
  pixels: [
    'پرش را خانه‌به‌خانه ببین',
    '«بپر» را بزن و بعد با «یک قاب جلو» آرام پیش برو. در ذره‌بین پایین بازی، گوش خرگوش را در دو قاب پیدا کن. کدام پیکسل‌ها عوض شدند؟',
  ],
  keys: [
    'یک کلید، دو برنامه',
    'اول در دفتر روی کلید «ب» بزن. بعد «بازی خرگوش» را انتخاب کن و همان کلید را دوباره بزن. این بار چه شد؟',
  ],
};
const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const powerNames = ['کوتاه', 'میانه', 'بلند'];
const startingScore = 5;
const saveKey = 'parsa-bunny-checkpoint-v1';
const deskTap = 'ضربه به میز، بدون فرمان پرش';

function readCheckpoint() {
  try {
    const item = JSON.parse(localStorage.getItem(saveKey));
    if (
      item &&
      Number.isInteger(item.stop) &&
      item.stop >= 0 &&
      item.stop <= TRAIL.length &&
      Number.isInteger(item.stars) &&
      item.stars >= 0 &&
      item.stars <= item.stop
    ) {
      return { stop: item.stop, stars: item.stars, collectedStars: checkpointStars(item) };
    }
  } catch {
    /* Storage may be unavailable. */
  }
  return null;
}

function status(run) {
  if (run.phase === 'home') return 'رسیدی به کلبه! می‌توانی دوباره برای ستاره‌ها بازی کنی.';
  if (run.phase === 'bump') return 'پایت به سنگ خورد. پرش بلندتری انتخاب کن و دوباره بپر.';
  if (run.phase === 'air' && run.nextPower !== null) return 'فرمان رسید! بعد از فرود دوباره می‌پری.';
  if (run.phase === 'air') return run.caught ? 'ستاره را گرفتی!' : 'خرگوش در هواست.';
  if (run.phase === 'land') return 'فرود آمدی! برای سنگ بعدی آماده‌ای؟';
  if (run.stop > 0) return 'از اینجا ادامه بده. برای سنگ بعدی «بپر» را بزن.';
  return 'خرگوش آماده است. برای اولین پرش «بپر» را بزن.';
}

function trailStatus(run, input) {
  if (run.phase === 'home') return `به کلبه رسیدی و ${fa(run.stars)} از ۴ ستاره را گرفتی. برای یک دور تازه «دوباره بازی کن» را بزن.`;
  if (input === deskTap) {
    return run.phase === 'air'
      ? 'تَق! میز فرمان تازه‌ای نفرستاد. خرگوش همان پرش قبلی را ادامه می‌دهد.'
      : 'تَق! با ضربه به میز، پرشی شروع نشد. حالا «بپر» را امتحان کن.';
  }
  if (run.phase === 'ready') return 'دکمه‌ی «ضربه روی میز» را امتحان کن و جای خرگوش را ببین.';
  if (run.phase === 'land' && run.nextPower === null) {
    return run.lastCaught
      ? 'از سنگ گذشتی و ستاره را گرفتی! حالا به بلندی ستاره‌ی بعدی نگاه کن.'
      : 'از سنگ گذشتی. این بار ستاره جا ماند. برای ستاره‌ی بعدی بلندی پرش را انتخاب کن.';
  }
  return status(run);
}

function scoreStatus(run) {
  if (run.phase === 'home') return `به کلبه رسیدی! در راه ${fa(run.stars - startingScore)} ستاره گرفتی. امتیاز آخر ${fa(run.stars)} است.`;
  if (run.phase === 'land') return run.lastCaught
    ? `یک ستاره گرفتی! حالا امتیازت ${fa(run.stars)} است.`
    : `ستاره جا ماند. امتیازت همان ${fa(run.stars)} ماند.`;
  if (run.phase === 'bump') return `پایت به سنگ خورد. امتیازت همان ${fa(run.stars)} ماند. بلندتر بپر.`;
  return status(run);
}

function ScoreCalculation({ run }) {
  const points = pointsOnJump(run);
  if (points === null) return run.phase === 'ready'
    ? `بازی با ${fa(run.stars)} ستاره شروع شد.`
    : 'خرگوش به ستاره می‌رسد؟';
  return <>
    {points ? 'ستاره را گرفت.' : run.phase === 'bump' ? 'به سنگ خورد.' : 'ستاره جا ماند.'}
    <bdi dir="ltr" className="bunny-score-sum">{fa(run.stars - points)} + {fa(points)} = {fa(run.stars)}</bdi>
  </>;
}

function Game({ lesson, activityId, onClose }) {
  const scoreLesson = lesson === 'score';
  const [run, setRun] = useState(() => newRun(scoreLesson ? startingScore : 0));
  const [power, setPower] = useState(1);
  const [manual, setManual] = useState(
    () => lesson === 'pixels' || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [grid, setGrid] = useState(lesson === 'pixels');
  const [pixelFrames, setPixelFrames] = useState(null);
  const [input, setInput] = useState('هنوز پیامی نرسیده');
  const [bag, setBag] = useState(false);
  const [writing, setWriting] = useState(lesson === 'keys');
  const [keyResult, setKeyResult] = useState(null);
  const notebook = useRef(null);
  const [checkpoint, setCheckpoint] = useState(() => (lesson === 'memory' ? readCheckpoint() : null));
  const [temporarySave, setTemporarySave] = useState(false);
  const [powered, setPowered] = useState(true);
  const [saveNote, setSaveNote] = useState('');
  const [sound, setSound] = useState(false);
  const audio = useRef(null);
  const previousSoundPhase = useRef(run.phase);
  const panel = useRef(null);
  const inspectId = useId();
  const [inspect, setInspect] = useState(() => ['board', 'score', 'pixels'].includes(lesson));
  const airborne = run.phase === 'air';
  const finished = run.phase === 'home';
  const moving = airborne || (run.phase === 'land' && run.nextPower !== null);
  const stepOnPress = manual && moving && lesson !== 'gate';
  const pos = position(run);

  // Keep the child's play mode when leaving the tab, closing a lesson or scrolling away.
  useEffect(() => {
    if (!moving || manual || writing) return;
    let inView = false;
    let timer;
    function syncClock() {
      window.clearInterval(timer);
      if (inView && !document.hidden) timer = window.setInterval(() => setRun(tick), 45);
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncClock();
    });
    observer.observe(panel.current);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, [moving, manual, writing]);
  useEffect(
    () => () => {
      audio.current?.close().catch(() => {});
    },
    [],
  );
  useEffect(() => {
    const phaseChanged = previousSoundPhase.current !== run.phase;
    previousSoundPhase.current = run.phase;
    const ctx = audio.current;
    if (!phaseChanged || !sound || !ctx || !['land', 'home', 'bump'].includes(run.phase)) return;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.frequency.setValueAtTime(run.phase === 'bump' ? 130 : 380, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.09);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    osc.start(t);
    osc.stop(t + 0.11);
  }, [run.phase, sound]);

  function leap(source) {
    if (lesson === 'keys') setKeyResult(null);
    setBag(false);
    if (finished) {
      reset();
      return;
    }
    if (stepOnPress) {
      setInput('یک قاب جلو');
      setRun(tick);
      return;
    }
    const buffer = lesson !== 'gate' && run.stop + 1 < TRAIL.length;
    setInput(airborne ? (buffer ? 'پرش بعدی آماده شد' : 'فرمان رسید؛ هنوز در هوایی') : source);
    setRun((prev) => jump(prev, power, buffer));
  }
  function openBag(source) {
    setBag((prev) => !prev);
    setInput(source);
    if (lesson === 'keys') setKeyResult({ bag: true, text: bag ? 'بازی کوله را بست.' : 'بازی کوله را باز کرد.' });
  }
  function selectProgram(nextWriting) {
    if (nextWriting !== writing) {
      setKeyResult(null);
      flushSync(() => setWriting(nextWriting));
    }
    if (nextWriting) notebook.current.focus({ preventScroll: true });
  }
  function showEdit(data, type) {
    const erased = type?.startsWith('delete');
    const text = erased ? 'دفتر نوشته‌ی انتخاب‌شده یا حرف کنار نشانگر را پاک کرد.'
      : data?.length === 1 ? 'دفتر «' + data + '» را جای نشانگر نوشت.' : 'نوشته‌ی دفتر تغییر کرد.';
    setKeyResult({ text });
  }
  function pressLetter() {
    if (writing) {
      const field = notebook.current;
      field.setRangeText('ب', field.selectionStart, field.selectionEnd, 'end');
      showEdit('ب', 'insertText');
      field.focus({ preventScroll: true });
    } else {
      openBag('کلید «ب»');
    }
  }
  function keys(event) {
    if (!powered || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input, select')) return;
    if (writing) {
      if (event.key === 'ب') {
        event.preventDefault();
        pressLetter();
      }
      return;
    }
    if (
      event.key === 'ArrowUp' ||
      (event.code === 'Space' && event.target.classList.contains('bunny-scene'))
    ) {
      event.preventDefault();
      if (!event.repeat) leap('کلید پرش');
    } else if (event.key === 'ب' || event.key.toLowerCase() === 'b' || (lesson === 'keys' && event.code === 'KeyF')) {
      event.preventDefault();
      if (!event.repeat) openBag('کلید «' + event.key + '»');
    }
  }
  function reset() {
    if (lesson === 'keys') setKeyResult(null);
    setRun(newRun(scoreLesson ? startingScore : 0));
    setBag(false);
    setInput('شروع دوباره');
    setSaveNote('');
  }
  function save() {
    const mark = { stop: run.stop, stars: run.stars, collectedStars: run.collectedStars };
    setCheckpoint(mark);
    try {
      localStorage.setItem(saveKey, JSON.stringify(mark));
      setTemporarySave(false);
      setSaveNote(run.phase === 'bump'
        ? 'نشان روی زمین، پیش از همین سنگ ذخیره شد. از آن‌جا می‌توانی دوباره بپری.'
        : 'نشان ذخیره شد. اگر صفحه را دوباره باز کنی، می‌توانی از همین‌جا ادامه بدهی.');
    } catch {
      setTemporarySave(true);
      setSaveNote('مرورگر اجازهٔ ذخیره نداد. تا پیش از بازخوانی صفحه می‌توانی به این نشان برگردی.');
    }
  }
  function restore() {
    if (!checkpoint) return;
    const phase = checkpoint.stop === TRAIL.length ? 'home' : 'ready';
    // Loading a saved arrival should not play the sound of a new landing.
    previousSoundPhase.current = phase;
    setRun({
      ...newRun(checkpoint.stars),
      stop: checkpoint.stop,
      collectedStars: checkpoint.collectedStars,
      phase,
    });
    setBag(false);
    setInput('خواندن نشان ذخیره‌شده');
    const historyNote = checkpoint.collectedStars.includes(null)
      ? ' علامت سؤال یعنی نشانِ قدیمی نگفته کدام ستاره را گرفتی.' : '';
    setSaveNote(`خرگوش دوباره کنار پرچم است. از ${fa(checkpoint.stop)} سنگ گذشته‌ای و ${fa(checkpoint.stars)} ستاره داری.` + historyNote);
  }
  function switchGamePower() {
    reset();
    setPowered(!powered);
    if (powered) {
      setSaveNote(checkpoint ? 'بازی خاموش شد. رم خالی است. نشان ذخیره‌شده هنوز هست.' : 'بازی خاموش شد. رم خالی است. هنوز نشانی ذخیره نکرده‌ای.');
    } else {
      setSaveNote(checkpoint ? 'بازی از اول روشن شد. «برگشت به نشان» را بزن تا خرگوش کنار پرچم برگردد.' : 'بازی از اول روشن شد. بعد از یک پرش می‌توانی جایت را ذخیره کنی.');
    }
  }
  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio.current ||= new Audio();
      await audio.current.resume();
      setSound(true);
    } catch {
      setSound(false);
    }
  }
  let calculation = 'پا روی زمین است';
  if (input === deskTap) calculation = 'از میز فرمانی برای پرش نرسید.';
  else if (keyResult?.bag) calculation = 'فرمان کلید، حالت کوله را عوض کرد.';
  else if (airborne) calculation = run.frame < HOP_FRAMES / 2 ? 'جای بعدی را بالاتر بکش' : 'جای بعدی را پایین‌تر بکش';
  else if (run.phase === 'bump') calculation = 'این پرش به سنگ رسید';
  let message = status(run);
  let jumpLabel = 'بپر!';
  if (finished) jumpLabel = 'دوباره بازی کن';
  else if (stepOnPress) jumpLabel = 'یک قاب جلو';
  else if (run.phase === 'bump') jumpLabel = 'از زمین دوباره بپر';
  if (manual && run.phase === 'land' && run.nextPower !== null) {
    message = `فرود آمدی! «یک قاب جلو» را بزن تا پرشِ ${powerNames[run.nextPower]} که انتخاب کرده بودی شروع شود.`;
  } else if (manual && airborne) {
    if (input === deskTap) message = 'تَق! با ضربه به میز جای خرگوش عوض نشد. «یک قاب جلو» را بزن.';
    else if (run.caught) message = 'ستاره را گرفتی! «یک قاب جلو» را بزن تا پرش ادامه پیدا کند.';
    else if (pointsOnJump(run) === 0) message = 'ستاره جا ماند. با «یک قاب جلو» فرود خرگوش را ببین.';
    else message = 'زمان ایستاده. «یک قاب جلو» را بزن.';
  } else if (scoreLesson) message = scoreStatus(run);
  else if (lesson === 'trail') message = trailStatus(run, input);

  return (
    <section id={activityId} className="bunny-game" aria-label="بازی پرش خرگوش" onKeyDown={keys} ref={panel}>
      <header className="bunny-heading">
        <span className="bunny-emblem" aria-hidden="true"><Rabbit size={23} /></span>
        <div className="bunny-intro">
          <h3>{lesson === 'trail' ? 'راه خانه‌ی خرگوش' : lessons[lesson][0]}</h3>
          <p>{lessons[lesson][1]}</p>
        </div>
        {onClose && <button type="button" className="bunny-close" onClick={onClose} aria-label={lesson === 'trail' ? 'بستن بازی و برگشت به جلد' : 'بستن بازی خرگوش'}>
          <X size={17} aria-hidden="true" /> بستن بازی
        </button>}
      </header>
      {lesson === 'keys' && (
        <div className="bunny-key-lab">
          <div className="bunny-key-ribbon">
            <div className="bunny-programs" role="group" aria-label="انتخاب برنامه">
              <button type="button" aria-pressed={writing} onClick={() => selectProgram(true)}>
                <NotebookPen size={16} aria-hidden="true" /> دفتر پارسا
              </button>
              <button type="button" aria-pressed={!writing} onClick={() => selectProgram(false)}>
                <Rabbit size={16} aria-hidden="true" /> بازی خرگوش
              </button>
            </div>
            <button className="bunny-letter" type="button" onClick={pressLetter} aria-label="زدن کلید ب">
              <kbd aria-hidden="true">ب</kbd> کلید «ب» را بزن
            </button>
          </div>
          <label className="bunny-notebook" hidden={!writing}>
            نوشته‌ی من
            <input ref={notebook} type="text" dir="auto" autoComplete="off"
              onInput={e => showEdit(e.nativeEvent.data, e.nativeEvent.inputType)}
              placeholder="اینجا هم می‌توانی با کیبورد بنویسی." />
          </label>
          {!writing && <p>کلید «ب» کوله را باز و بسته می‌کند. روی کیبورد انگلیسی، همین جای کلید با <bdi>F</bdi> نشان داده می‌شود. برای پرش، روی دشت بزن و کلید فاصله را امتحان کن.</p>}
          <div className="bunny-key-result" role="status">{keyResult?.text}</div>
        </div>
      )}
      <div className="bunny-stage" hidden={writing}>
        <button
          type="button"
          className="bunny-scene"
          disabled={!powered}
          aria-label={jumpLabel + ' (کلیک یا کلید فاصله)'}
          aria-keyshortcuts="Space ArrowUp"
          onClick={(e) => leap(e.detail ? 'لمس یا کلیک روی دشت' : 'کلید پرش')}
        >
          <Meadow run={run} grid={lesson !== 'pixels' && grid} checkpointStop={checkpoint?.stop}
            onPixelFrame={lesson === 'pixels' ? setPixelFrames : undefined} />
        </button>
        {pixelFrames && <span aria-hidden="true" className="bunny-crop-outline" style={{
          left: 100 * pixelFrames.left / pixelFrames.now.width + '%',
          top: 100 * pixelFrames.top / pixelFrames.now.height + '%',
          width: 100 * pixelFrames.width / pixelFrames.now.width + '%',
          height: 100 * pixelFrames.height / pixelFrames.now.height + '%',
        }} />}
        {!powered && <div className="bunny-power-screen"><Power size={26} aria-hidden="true" />بازی خاموش است</div>}
        {powered && <div className="bunny-hud">
          <span className="bunny-score" aria-label={fa(run.stars) + ' ستاره'}>
            <Star size={16} fill="currentColor" /> {fa(run.stars)}
          </span>
          <span>{fa(run.stop)} از ۴ سنگ</span>
          <div className="bunny-stones" aria-hidden="true">
            {TRAIL.map((_, i) => <i key={i} className={i < run.stop ? 'cleared' : ''} />)}
          </div>
        </div>}
        {finished && !bag && (
          <div className="bunny-home"><Star size={17} /> به کلبه رسیدی!</div>
        )}
        {bag && (
          <div className="bunny-bag">
            <Backpack size={19} /> کوله‌ی خرگوش · {fa(run.stars)} ستاره
          </div>
        )}
      </div>
      <div className="bunny-deck" hidden={writing}>
        <fieldset className="bunny-play-controls" disabled={!powered}>
        <div className="bunny-actions">
          {lesson === 'trail' && (
            <button className="bunny-desk" type="button" data-first-action={run.phase === 'ready' && input !== deskTap ? '' : undefined}
              onClick={() => setInput(deskTap)}>
              <Hand size={16} aria-hidden="true" /> ضربه روی میز
            </button>
          )}
          <button
            type="button"
            className="bunny-jump"
            onClick={() => leap('دکمه‌ی پرش')}
          >
            {finished ? <RotateCcw size={17} /> : stepOnPress ? <StepForward size={17} /> : <ArrowUp size={18} />}
            {jumpLabel}
          </button>
          <label>
            بلندی پرش
            <CenteredSelect value={power} onChange={(e) => setPower(Number(e.target.value))}>
              {powerNames.map((name, i) => <option value={i} key={name}>{name}</option>)}
            </CenteredSelect>
          </label>
          {manual && lesson === 'gate' && (
            <button type="button" disabled={!airborne} onClick={() => setRun(tick)}>
              <StepForward size={15} /> یک قاب جلو
            </button>
          )}
        </div>
        <div className="bunny-message" role="status">
          {powered ? message : 'دکمه‌ی روشن کردن بازی کنار نشان ذخیره است.'}
        </div>
        <div className="bunny-tools">
          <button className="bunny-mode" type="button" aria-pressed={manual} onClick={() => setManual((v) => !v)}>
            <StepForward size={15} aria-hidden="true" /> قدم‌به‌قدم
            <span aria-hidden="true" className="bunny-mode-state">{manual ? 'روشن' : 'خاموش'}</span>
          </button>
          <button type="button" aria-pressed={bag} onClick={() => openBag('دکمه‌ی کوله')}>
            <Backpack size={15} /> کوله
          </button>
          <button type="button" aria-pressed={grid} onClick={() => setGrid((v) => !v)}>
            <Grid2X2 size={15} /> {lesson === 'pixels' ? 'خط‌های ذره‌بین' : 'شبکه'}
          </button>
          <button type="button" aria-pressed={sound} onClick={toggleSound}>
            {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} صدای فرود
          </button>
          <button type="button" onClick={reset}>
            <RotateCcw size={15} /> از اول
          </button>
        </div>
        </fieldset>
        {lesson === 'pixels' && <PixelLens frames={pixelFrames} grid={grid} manual={manual} jumpLabel={jumpLabel}
          onMove={() => leap('دکمه‌ی ذره‌بین')} />}
        {lesson === 'memory' && (
          <div className="bunny-checkpoint">
            <div className="bunny-checkpoint-pair">
              <div>
                <span><MemoryStick size={17} aria-hidden="true" /> الان در رَم</span>
                <strong>{powered ? `${fa(run.stop)} سنگ · ${fa(run.stars)} ستاره` : 'رم خالی است'}</strong>
              </div>
              <div>
                <span><HardDrive size={17} aria-hidden="true" />{temporarySave ? 'نشان موقت' : 'نشان ذخیره‌شده'}</span>
                <strong>{checkpoint ? `${fa(checkpoint.stop)} سنگ · ${fa(checkpoint.stars)} ستاره` : 'هنوز نشانی نداری'}</strong>
              </div>
            </div>
            <div className="bunny-save">
              <button type="button" disabled={!powered || airborne} onClick={save}>
                <Save size={15} aria-hidden="true" /> اینجا را ذخیره کن
              </button>
              <button type="button" disabled={!powered || !checkpoint} onClick={restore}>
                <RotateCcw size={15} aria-hidden="true" /> برگشت به نشان
              </button>
              <button type="button" className="bunny-power-toggle" onClick={switchGamePower}><Power size={15} aria-hidden="true" />{powered ? 'برق بازی را قطع کن' : 'بازی را روشن کن'}</button>
              <span role="status">{saveNote}</span>
            </div>
          </div>
        )}
      </div>
      <div className="bunny-inspector" hidden={writing || !powered}>
        <button
          className="bunny-inspect-toggle"
          type="button"
          aria-expanded={inspect}
          aria-controls={inspectId}
          onClick={() => setInspect((v) => !v)}
        >
          پشت صحنه‌ی بازی <ChevronDown size={16} />
        </button>
        <div id={inspectId} className="bunny-readings" hidden={!inspect}>
          <div>
            <strong><Keyboard size={16} aria-hidden="true" />ورودی</strong>
            <span>{input}</span>
            {scoreLesson && run.phase !== 'ready' && <span>بلندی این پرش {powerNames[run.power]} است.</span>}
          </div>
          <div>
            <strong><Cpu size={16} aria-hidden="true" />پردازش</strong>
            <span>{scoreLesson ? <ScoreCalculation run={run} /> : calculation}</span>
          </div>
          <div>
            <strong><MemoryStick size={16} aria-hidden="true" />حافظه</strong>
            <span>
              {keyResult?.bag ? (bag ? 'کوله باز است' : 'کوله بسته است') : fa(run.stars) + ' ستاره'}
            </span>
          </div>
          <div>
            <strong><Monitor size={16} aria-hidden="true" />خروجی</strong>
            <span>
              {keyResult?.bag ? (bag ? 'کوله در دشت دیده می‌شود.' : 'کوله از دشت کنار رفت.') : scoreLesson ? `عدد ${fa(run.stars)} کنار ستاره‌ی بالای بازی` :
                <>جلو {fa(Math.round(pos.x))} · بالا {fa(pos.y)} پیکسل</>}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function BunnyGame({ lesson = 'trail', expanded = false, activityId = 'bunny-' + lesson, onClose }) {
  const [open, setOpen] = useState(() => {
    const url = new URL(window.location.href);
    return expanded || (url.hash.slice(1) || url.searchParams.get('section')) === activityId;
  });
  const [started, setStarted] = useState(open);
  const launcher = useRef(null);
  const content = useRef(null);
  const contentId = useId();
  if (expanded) return <Game lesson={lesson} activityId={activityId} onClose={onClose} />;

  function show() {
    setStarted(true);
    setOpen(true);
  }

  return (
    <div id={activityId} className="bunny-insert" data-book-title={lessons[lesson][0]}
      data-book-aliases={lesson === 'keys' ? 'زیر دکمه‌ها چه خبر است؟|تمرین تایپ|تایپ فارسی|کیبورد خرگوش|صفحه کلید خرگوش|دفتر خرگوش|keyboard typing|typing game|bunny keyboard' : undefined}
      onFocus={event => { if (event.target === event.currentTarget) show(); }}>
      {!open && <button ref={launcher} type="button" className="bunny-launcher"
        aria-expanded={false} aria-controls={contentId}
        onClick={() => {
          flushSync(show);
          content.current.querySelector('.bunny-letter, .bunny-jump:not(:disabled), .bunny-power-toggle')?.focus({ preventScroll: true });
        }}>
        <Rabbit size={19} aria-hidden="true" />
        <span>{lessons[lesson][0]}</span>
        <Play size={15} aria-hidden="true" />
      </button>}
      <div ref={content} id={contentId} hidden={!open}>
        {started && <Game lesson={lesson} onClose={() => {
          flushSync(() => setOpen(false));
          launcher.current?.focus({ preventScroll: true });
        }} />}
      </div>
    </div>
  );
}
