import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Laptop, Pause, Play, RotateCcw, Router, Smartphone, StepForward } from 'lucide-react';
import Meadow from '../bunny/Meadow';
import { HOP_FRAMES, TRAIL, jump, newRun, tick } from '../bunny/trail';
import { fa, StoryGame } from './StoryGame';
import './networkBunny.css';

function jumpFrames(start, power) {
  const frames = [jump(start, power)];
  for (let i = 0; i < HOP_FRAMES; i++) frames.push(tick(frames[i]));
  return frames;
}

const initial = () => ({
  frames: [newRun()], time: 0, delay: 0,
  paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
});

function Screen({ label, Icon, run }) {
  return (
    <figure className="network-bunny-screen">
      <figcaption><Icon size={17} aria-hidden="true"/>{label}</figcaption>
      <Meadow run={run} />
      <small>{run.phase === 'air' ? 'در هوا' : run.phase === 'home' ? 'رسید به خانه' : 'روی زمین'} · جای خرگوش {fa(run.stop)} از {fa(TRAIL.length)}</small>
    </figure>
  );
}

export default function NetworkBunny() {
  const screens = useRef(null);
  const [game, setGame] = useState(initial);
  const [busyRouter, setBusyRouter] = useState(false);
  const last = game.frames.length - 1;
  const finish = last + game.delay;
  const active = game.time < finish;
  const localFrame = Math.min(game.time, last);
  const remoteFrame = Math.max(0, Math.min(game.time - game.delay, last));
  const source = game.frames[localFrame];
  const destination = game.time < game.delay ? game.before : game.frames[remoteFrame];
  const done = source.phase === 'home' && !active;

  useEffect(() => {
    if (!active || game.paused) return;
    let timer;
    function hold() {
      clearInterval(timer);
      setGame(current => ({ ...current, paused: true }));
    }
    function checkVisibility() { if (document.hidden) hold(); }
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry.isIntersecting || document.hidden) { hold(); return; }
      timer = setInterval(() => setGame(current => ({ ...current, time: Math.min(current.time + 1, finish) })), 75);
    });
    observer.observe(screens.current.closest('.story-game'));
    document.addEventListener('visibilitychange', checkVisibility);
    window.addEventListener('pagehide', hold);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', checkVisibility);
      window.removeEventListener('pagehide', hold);
    };
  }, [active, finish, game.paused]);

  function sendJump(power) {
    if (active || done) return;
    setGame({
      before: source,
      frames: jumpFrames(source, power),
      time: 1,
      delay: busyRouter ? 15 : 5,
      paused: game.paused,
    });
  }

  const atRouter = game.time >= 3 && game.time < game.delay - 2;
  let news = 'هر دو خرگوش آماده‌اند. بلندی پرش را انتخاب کن.';
  if (last && !active) news = done ? 'هر دو به خانه رسیدند! یک بار دیگر با مسیر شلوغ یا خلوت بازی کن.' : 'حالا هر دو خرگوش در یک جا هستند. یک پرش دیگر بفرست.';
  else if (active && game.time < 3) news = 'خرگوش پارسا پرید. پیامِ پرش با وای‌فای به طرف روتر می‌رود.';
  else if (active && atRouter) news = 'پیام به روتر رسیده و پشت پیام‌های دیگر منتظر است. به خرگوش دوستت نگاه کن.';
  else if (active && game.time < game.delay) news = 'روتر پیام را برای دوست پارسا فرستاد. خرگوش او هنوز روی زمین است.';
  else if (active) news = 'پیام رسید. دستگاهِ دوست پارسا همان پرش را کمی دیرتر نشان می‌دهد.';

  const station = !active ? -1 : game.time < 3 ? 0 : game.time < game.delay ? 1 : 2;
  return (
    <StoryGame name="network-bunny" title="یک پرش روی دو صفحه"
      prompt="پارسا و دوستش روی یک وای‌فای بازی می‌کنند. یک پرش بفرست و ببین اول کدام خرگوش می‌پرد. اینجا سفر پیام را آهسته می‌بینی.">
      <div className="network-bunny-screens" ref={screens}>
        <Screen label="رایانه‌ی پارسا" Icon={Laptop} run={source} />
        <Screen label="گوشی دوستش" Icon={Smartphone} run={destination} />
      </div>
      <div className="network-bunny-route" aria-label="مسیر پیام">
        <span data-current={station === 0}><Laptop size={16} aria-hidden="true"/>پارسا</span>
        <ArrowLeft size={15} aria-hidden="true"/><span data-current={station === 1}><Router size={16} aria-hidden="true"/>روتر</span>
        <ArrowLeft size={15} aria-hidden="true"/><span data-current={station === 2}><Smartphone size={16} aria-hidden="true"/>دوستش</span>
      </div>
      <div className="network-bunny-actions">
        <button type="button" className="network-bunny-jump" aria-disabled={active || done} onClick={() => sendJump(1)}>پرش معمولی</button>
        <button type="button" className="network-bunny-jump" aria-disabled={active || done} onClick={() => sendJump(2)}>پرش بلند</button>
        <label><input type="checkbox" checked={busyRouter} onChange={e => setBusyRouter(e.target.checked)}/>روتر در پرش بعد شلوغ باشد</label>
      </div>
      <div className="network-bunny-playback">
        <button type="button" aria-disabled={!active} onClick={() => active && setGame(s => ({ ...s, paused: !s.paused }))}>
          {game.paused || !active ? <Play size={14} aria-hidden="true"/> : <Pause size={14} aria-hidden="true"/>}{game.paused || !active ? 'ادامه' : 'مکث'}</button>
        <button type="button" aria-disabled={!active} onClick={() => active && setGame(s => ({ ...s, paused: true, time: Math.min(s.time + 1, finish) }))}><StepForward size={15} aria-hidden="true"/>یک گام</button>
        <button type="button" onClick={() => setGame({ ...initial(), paused: game.paused })}><RotateCcw size={14} aria-hidden="true"/>از اول</button>
      </div>
      <output>{news}</output>
    </StoryGame>
  );
}
