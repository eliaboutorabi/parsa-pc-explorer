import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Globe, Laptop, Pause, Play, RotateCcw, Router, Smartphone, StepForward } from 'lucide-react';
import Meadow from '../bunny/Meadow';
import { HOP_FRAMES, jump, newRun, position, tick } from '../bunny/trail';
import { fa, StoryGame } from './StoryGame';
import './networkBunny.css';

const parsa = { Icon: Laptop, name: 'رایانه‌ی پارسا', at: 0 };
const homeRouter = { Icon: Router, name: 'روتر خانه‌ی پارسا', at: 3 };
const friend = { Icon: Smartphone, name: 'گوشی دوستش' };
const paths = {
  home: [parsa, homeRouter, { ...friend, at: 5 }],
  away: [parsa, homeRouter, { Icon: Globe, name: 'شبکه‌های اینترنت', at: 7 },
    { Icon: Router, name: 'روتر خانه‌ی دوست', at: 11 }, { ...friend, at: 13 }],
};
const queueWait = 10;
const arrivalAt = (station, queued) => station.at + (queued && station.at > homeRouter.at ? queueWait : 0);

function jumpFrames(start, power) {
  const frames = [jump(start, power)];
  for (let i = 0; i < HOP_FRAMES; i++) frames.push(tick(frames[i]));
  return frames;
}

const initial = () => ({
  frames: [newRun()], time: 0, delay: 0, path: 'home', queued: false,
  paused: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
});

function Screen({ label, Icon, run }) {
  const pos = position(run);
  return (
    <figure className="network-bunny-screen">
      <figcaption><Icon size={17} aria-hidden="true"/>{label}</figcaption>
      <Meadow run={run} />
      <small><span>{run.phase === 'home' ? 'رسید به کلبه' : pos.y ? 'در هوا' : 'روی زمین'}</span>
        <span>جلو {fa(Math.round(pos.x))} · بالا {fa(pos.y)} پیکسل</span></small>
    </figure>
  );
}

export default function NetworkBunny() {
  const screens = useRef(null);
  const playButton = useRef(null);
  const stepButton = useRef(null);
  const focusAfterLaunch = useRef(null);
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
    if (!active || !focusAfterLaunch.current) return;
    focusAfterLaunch.current.focus();
    focusAfterLaunch.current = null;
  }, [active]);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function pauseWhenRequested(event) {
      if (event.matches) setGame(s => s.paused ? s : { ...s, paused: true });
    }
    preference.addEventListener('change', pauseWhenRequested);
    return () => preference.removeEventListener('change', pauseWhenRequested);
  }, []);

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

  const stops = paths[game.path];
  function choosePath(path) {
    if (active || path === game.path) return;
    // Both screens keep their landing place. The next message uses the chosen route.
    setGame(s => ({ ...s, path, frames: [source], time: 0, delay: 0, previousDelay: s.delay || s.previousDelay }));
  }
  function sendJump(event, power, start = source) {
    if (active || start.phase === 'home') return;
    if (event.detail === 0) focusAfterLaunch.current = game.paused ? stepButton.current : playButton.current;
    setGame({
      before: start, power, path: game.path, queued: busyRouter,
      previousDelay: start === game.before ? game.delay || game.previousDelay : null,
      frames: jumpFrames(start, power),
      time: 1,
      delay: arrivalAt(stops.at(-1), busyRouter),
      paused: game.paused,
    });
  }

  const station = last ? stops.findLastIndex(stop => game.time >= arrivalAt(stop, game.queued)) : -1;
  let news = 'دوست پارسا کجاست؟ مسیر را انتخاب کن و یک پرش بفرست.';
  if (!last && done) news = 'هر دو خرگوش کنار کلبه‌اند. برای مقایسهٔ دو راه «همان پرش دوباره» را بزن.';
  else if (last && !active && game.previousDelay) {
    const difference = game.delay - game.previousDelay;
    const timing = difference
      ? `بار پیش ${fa(game.previousDelay)} گام طول کشید. این بار خبر در ${fa(game.delay)} گام رسید، یعنی ${fa(Math.abs(difference))} گام ${difference > 0 ? 'دیرتر' : 'زودتر'}.`
      : `خبرِ پرش هر دو بار در ${fa(game.delay)} گام رسید.`;
    news = (done ? 'هر دو خرگوش به کلبه رسیدند! ' : 'هر دو خرگوش دوباره در یک جایند. ') + timing;
  } else if (last && !active) news = done ? 'هر دو خرگوش به کلبه رسیدند! می‌توانی همین پرش را از راه دیگری بفرستی.' : 'هر دو خرگوش دوباره در یک جایند. برای مقایسه، مسیر را عوض کن و «همان پرش دوباره» را بزن.';
  else if (active && station === 0) news = 'رایانه‌ی پارسا فرمان پرش را با وای‌فای به روتر خانه می‌فرستد. کدام خرگوش زودتر پرید؟';
  else if (active && station === 1 && game.queued && game.time < homeRouter.at + queueWait) news = 'خبر پرش در روتر پارسا پشت پیام‌های دیگر منتظر است. خرگوشِ دوستش هنوز روی زمین است.';
  else if (active && station === stops.length - 1) news = 'خبر پرش به گوشی رسید. گوشی همان پرش را از همین‌جا شروع می‌کند.';
  else if (active && game.path === 'home') news = 'روتر با وای‌فایِ همین خانه خبر را به گوشی می‌فرستد. پیام از خانه بیرون نمی‌رود.';
  else if (active && station === 1) news = 'دوستش در شهر دیگری است. روتر پارسا خبرِ پرش را به شبکه‌های اینترنت می‌فرستد.';
  else if (active && station === 2) news = 'دستگاه‌های بین راه خبر را دست‌به‌دست می‌کنند تا به روتر خانه‌ی دوستش برسد.';
  else if (active) news = 'خبر به روتر خانه‌ی دوست رسید. حالا با وای‌فایِ آن خانه به گوشی می‌رود.';

  let tripClock = game.previousDelay ? `پرش قبلی در ${fa(game.previousDelay)} گام رسید` : 'آماده‌ی فرستادن';
  if (last) tripClock = game.time < game.delay ? `گام ${fa(game.time)} · پیام در راه است` : `پیام در گام ${fa(game.delay)} رسید`;

  return (
    <StoryGame name="network-bunny" title="یک پرش روی دو صفحه"
      searchAliases="بازی دونفره|بازی دو نفره|تاخیر شبکه|تأخیر شبکه|بازی خرگوش در شبکه|network latency|multiplayer"
      prompt="اول وقتی دوستش مهمان پارساست یک پرش بفرست. بعد دوستش را به خانه‌ی خودش ببر و همان پرش را تکرار کن. خبرِ پرش در کدام راه دیرتر می‌رسد؟">
      <div className="network-bunny-settings">
        <fieldset className="network-bunny-destination" disabled={active}>
          <legend>دوست پارسا کجاست؟</legend>
          {[['home', 'مهمانِ پارسا'], ['away', 'در شهر دیگر']].map(([id, label]) => <label key={id}>
            <input type="radio" name="network-bunny-destination" value={id} checked={game.path === id} onChange={() => choosePath(id)} />{label}
          </label>)}
        </fieldset>
        <label className="network-bunny-queue-setting"><input type="checkbox" checked={busyRouter} onChange={e => setBusyRouter(e.target.checked)}/>روتر در پرش بعد شلوغ باشد</label>
      </div>
      <div className="network-bunny-screens" ref={screens}>
        <Screen label="رایانه‌ی پارسا" Icon={Laptop} run={source} />
        <Screen label="گوشی دوستش" Icon={Smartphone} run={destination} />
      </div>
      <div className="network-bunny-actions">
        <button type="button" className="network-bunny-jump" tabIndex={active || done ? -1 : undefined} aria-disabled={active || done} onClick={event => sendJump(event, 1)}>پرش معمولی</button>
        <button type="button" className="network-bunny-jump" tabIndex={active || done ? -1 : undefined} aria-disabled={active || done} onClick={event => sendJump(event, 2)}>پرش بلند</button>
      </div>
      <div className="network-bunny-playback">
        <button ref={playButton} type="button" aria-disabled={!active} tabIndex={active ? undefined : -1} onClick={() => active && setGame(s => ({ ...s, paused: !s.paused }))}>
          {game.paused || !active ? <Play size={14} aria-hidden="true"/> : <Pause size={14} aria-hidden="true"/>}{game.paused || !active ? 'ادامه' : 'مکث'}</button>
        <button ref={stepButton} type="button" aria-disabled={!active} tabIndex={active ? undefined : -1} onClick={() => active && setGame(s => ({ ...s, paused: true, time: Math.min(s.time + 1, finish) }))}><StepForward size={15} aria-hidden="true"/>یک گام</button>
        {game.before && <button type="button" aria-disabled={active} tabIndex={active ? -1 : undefined} onClick={event => sendJump(event, game.power, game.before)}>
          <RotateCcw size={14} aria-hidden="true"/>همان پرش دوباره</button>}
        <button type="button" onClick={() => setGame({ ...initial(), path: game.path, paused: game.paused })}><RotateCcw size={14} aria-hidden="true"/>از اول</button>
      </div>
      <div className="network-bunny-route-heading">
        <h5>راهِ خبر پرش</h5>
        <span>{tripClock}</span>
      </div>
      <ol className="network-bunny-route" aria-label="ایستگاه‌های پیامِ پرش" style={{ '--stops': stops.length }}>
        {stops.map(({ Icon, name }, i) => <li key={name} data-current={station === i} aria-current={station === i ? 'step' : undefined}>
          <Icon size={19} aria-hidden="true" /><span>{name}</span>
          {i < stops.length - 1 && <ArrowLeft className="network-bunny-arrow" size={14} aria-hidden="true" />}
        </li>)}
      </ol>
      <output aria-live={game.paused || !active ? 'polite' : 'off'}>{news}</output>
      <p className="network-bunny-clock-note">هر گام، یک قدم از زمانِ این بازی است. زمانِ واقعیِ رسیدن پیام به فاصله و شلوغی راه هم بستگی دارد.</p>
      <a id="network-bunny-packet-link" className="network-bunny-packet-link" href={'#message-route-' + (game.path === 'home' ? 'wifi' : 'mixed')}
        onClick={event => {
          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            window.history.replaceState({ ...window.history.state, bookReturnTo: event.currentTarget.id }, '');
          }
        }}>
        {game.path === 'home' ? 'حالا یک نوشته را در همین خانه بفرست' : 'یک نوشته را تا خانه‌ی دوستی آن‌سوی دریا بفرست'}<ArrowLeft size={15} aria-hidden="true" />
      </a>
    </StoryGame>
  );
}
