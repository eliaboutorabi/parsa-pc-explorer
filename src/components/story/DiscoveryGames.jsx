import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Headphones, Mail, PackageOpen, Pause, Play, RotateCcw, Send, Volume2, VolumeX } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';

export function LandingGame() {
  const [spot, setSpot] = useState(0);
  return (
    <StoryGame
      name="landing"
      title="رد پای خرگوش"
      prompt="یک بار بپر. برای پرش بعدی، بازی کدام خانه را به یاد می‌آورد؟"
    >
      <div className="story-footpath" dir="ltr">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <span aria-hidden="true">{i === spot ? '🐇' : i < spot ? '🐾' : '·'}</span>
            {fa(i)}
          </div>
        ))}
      </div>
      <div className="story-actions">
        <button type="button" onClick={() => setSpot(spot === 3 ? 0 : spot + 1)}>
          {spot === 3 ? 'از اول' : 'یک خانه بپر'}
        </button>
        <output>جای خرگوش در حافظه: {fa(spot)}</output>
      </div>
    </StoryGame>
  );
}

export function MouseGame() {
  const [x, setX] = useState(0);
  const [previous, setPrevious] = useState(0);
  function move(n) {
    if (n !== x) {
      setPrevious(x);
      setX(n);
    }
  }
  function followPointer(event) {
    const box = event.currentTarget.getBoundingClientRect();
    move(Math.max(-3, Math.min(3, Math.round((6 * (event.clientX - box.left)) / box.width - 3))));
  }
  const snapshot = (n) => (
    <div className="story-sensor" aria-hidden="true">
      <i style={{ left: 50 - 12 * n + '%' }} />
    </div>
  );
  return (
    <StoryGame
      name="mouse-eye"
      title="از چشم ماوس نگاه کن"
      prompt="ماوس را روی میز بکش. خال در عکس قبلی کجا بود و در عکس تازه کجاست؟"
    >
      <div
        className="story-scene story-mouse-table"
        aria-hidden="true"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          followPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) followPointer(e);
        }}
      >
        <i />
        <span style={{ left: 50 + 15 * x + '%' }}>🖱️</span>
      </div>
      <label className="story-slider">
        جای ماوس روی میز
        <input
          aria-label="جای ماوس روی میز، از چپ به راست"
          type="range"
          min="-3"
          max="3"
          value={x}
          dir="ltr"
          onChange={(e) => move(Number(e.target.value))}
        />
      </label>
      <div className="story-frames">
        <div>عکس قبلی{snapshot(previous)}</div>
        <div>عکس تازه{snapshot(x)}</div>
      </div>
      <output>
        {x === previous
          ? 'هر دو عکس یکسان‌اند. ماوس را تکان بده.'
          : x > previous
            ? 'دست به راست رفت. خال در عکس تازه به چپ رفت.'
            : 'دست به چپ رفت. خال در عکس تازه به راست رفت.'}
      </output>
    </StoryGame>
  );
}

const packetOrder = [2, 0, 3, 1];
const portraitPreview = './illustrations/previews/parsa-and-robot-512.webp';

function packetPosition(piece) {
  return (piece % 2 ? '100%' : '0%') + ' ' + (piece > 1 ? '100%' : '0%');
}

export function EnvelopeGame() {
  const [arrived, setArrived] = useState(null);
  const firstPacket = useRef(null);
  const packButton = useRef(null);
  const packed = arrived !== null;
  const count = arrived?.length || 0;
  const finished = count === packetOrder.length;
  const lastPiece = arrived?.[count - 1];

  useEffect(() => {
    if (packed && count === 0) firstPacket.current?.focus({ preventScroll: true });
    if (finished) packButton.current?.focus({ preventScroll: true });
  }, [packed, count, finished]);

  function deliver(piece) {
    setArrived(pieces => pieces && !pieces.includes(piece) ? [...pieces, piece] : pieces);
  }

  return (
    <StoryGame
      name="envelopes"
      title="عکس را با چهار پاکت بفرست"
      prompt="پارسا می‌خواهد عکسش را برای دوستش بفرستد. عکس را چهار تکه کن. بعد انتخاب کن کدام پاکت زودتر برسد."
    >
      <div className="story-post">
        <div className="packet-station">
          <h5><Send size={17} aria-hidden="true" /> پیش پارسا</h5>
          {packed ? (
            <div className="packet-tray">
              {packetOrder.map((piece, i) => {
                const sent = arrived.includes(piece);
                return (
                  <button key={piece} type="button" ref={i === 0 ? firstPacket : undefined}
                    className="packet-envelope" aria-disabled={sent} tabIndex={sent ? -1 : 0}
                    aria-label={'پاکت ' + fa(piece + 1) + (sent ? ' رسید' : ' را بفرست')}
                    onClick={() => deliver(piece)}>
                    <span className="packet-stamp" aria-hidden="true"
                      style={{ backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) }} />
                    {sent ? <Check size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
                    <span>پاکت {fa(piece + 1)}</span>
                  </button>
                );
              })}
            </div>
          ) : <img className="packet-source" src={portraitPreview} alt="عکس کامل پارسا پشت کامپیوتر" loading="lazy" width="512" height="560" />}
        </div>
        <div className="packet-route" aria-hidden="true">
          <ArrowLeft size={22} />
          {count > 0 && <span key={lastPiece}>{fa(lastPiece + 1)}</span>}
        </div>
        <div className="packet-station">
          <h5><PackageOpen size={17} aria-hidden="true" /> پیش دوستش</h5>
          <div className="story-post-picture" dir="ltr" role="img"
            aria-label={finished ? 'عکس کامل به دوست پارسا رسید' : fa(count) + ' تکه از چهار تکه رسیده'}>
            {[0, 1, 2, 3].map(piece => (
              <span key={piece} className={arrived?.includes(piece) ? 'revealed' : ''}
                style={arrived?.includes(piece) ? { backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) } : undefined}>
                {!arrived?.includes(piece) && fa(piece + 1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="packet-footer">
        <button ref={packButton} type="button" onClick={() => setArrived(packed ? null : [])}>
          {packed ? <RotateCcw size={16} aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
          {packed ? 'از اول بازی کن' : 'عکس را چهار تکه کن'}
        </button>
        <output>
          {!packed ? 'دوست پارسا هنوز منتظر عکس است.'
            : finished ? 'عکس کامل شد! شماره‌ی روی هر پاکت به دوست پارسا گفت تکه را در کدام خانه بگذارد.'
            : count === 0 ? 'حالا یکی از چهار پاکت را بفرست.'
            : 'پاکت ' + fa(lastPiece + 1) + ' رسید و در خانه‌ی ' + fa(lastPiece + 1) + ' نشست. ' + fa(count) + ' از ۴ تکه رسیده است.'}
        </output>
      </div>
    </StoryGame>
  );
}

const paint = [
  '#8bd5dd',
  '#8bd5dd',
  '#ffd469',
  '#f7bc54',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#8bd5dd',
  '#b7a3d2',
  '#8bd5dd',
  '#719ea1',
  '#937da8',
  '#b7a3d2',
  '#937da8',
  '#719ea1',
  '#89b878',
  '#e69d82',
  '#89b878',
  '#619961',
  '#78a666',
  '#89b878',
  '#78a666',
  '#89b878',
];
export function PainterGame() {
  const [team, setTeam] = useState(1);
  const [turn, setTurn] = useState(0);
  const quota = paint.length / team;
  function start(t) {
    setTeam(t);
    setTurn(0);
  }
  return (
    <StoryGame
      name="painters"
      title="یک مداد یا چهار مداد؟"
      prompt="هر نقاش در هر نوبت یک خانه رنگ می‌کند. منظره را یک بار تنها و یک بار گروهی بساز."
    >
      <div className="story-paintboard" dir="ltr" aria-label={fa(turn * team) + ' خانه رنگ شده'}>
        {paint.map((c, i) => {
          const worker = Math.floor((i % 8) / (8 / team));
          const local = Math.floor(i / 8) * (8 / team) + ((i % 8) % (8 / team));
          return (
            <span key={i} style={{ background: local < turn ? c : undefined }}>
              {local === turn ? ['✏️', '🖍️', '✏️', '🖍️'][worker] : ''}
            </span>
          );
        })}
      </div>
      <div className="story-actions">
        <button type="button" aria-pressed={team === 1} onClick={() => start(1)}>
          یک نقاش
        </button>
        <button type="button" aria-pressed={team === 4} onClick={() => start(4)}>
          چهار نقاش
        </button>
        <button type="button" disabled={turn === quota} onClick={() => setTurn((t) => t + 1)}>
          یک نوبت رنگ کن
        </button>
      </div>
      <output>
        نوبت {fa(turn)} · {fa(team * turn)} از ۲۴ خانه{turn === quota ? ' · منظره کامل شد!' : ''}
      </output>
    </StoryGame>
  );
}

const notes = [262, 330, 392, 523, 392, 330, 294, 262];
export function SoundDetective() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [plugged, setPlugged] = useState(false);
  const [beat, setBeat] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const ctx = useRef(null),
    panel = useRef(null);
  const works = playing && !muted && plugged;
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      setAudioError(true);
      return;
    }
    try {
      ctx.current ||= new Audio();
      ctx.current
        .resume()
        .then(() => setAudioError(false))
        .catch(() => setAudioError(true));
    } catch {
      setAudioError(true);
    }
  }
  useEffect(
    () => () => {
      ctx.current?.close().catch(() => {});
    },
    [],
  );
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setBeat((b) => (b + 1) % notes.length), 460);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    observer.observe(panel.current);
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', hide);
    };
  }, [playing]);
  useEffect(() => {
    const audio = ctx.current;
    if (!works || !audio || audio.state !== 'running') return;
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime;
    osc.frequency.value = notes[beat];
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.065, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.28);
    return () => {
      osc.disconnect();
      gain.disconnect();
    };
  }, [beat, works]);
  return (
    <StoryGame
      name="silent-song"
      title="پرونده‌ی آهنگ بی‌صدا"
      prompt="آهنگ را پخش کن. از روی نوار پخش، دکمه‌ی صدا و سیم هدفون پیدا کن چرا چیزی نمی‌شنوی."
    >
      <div className="story-player" ref={panel}>
        <div className="song-clue">
          <h5>آهنگ</h5>
          <div className="story-beats" aria-hidden="true">
            {notes.map((n, i) => (
              <i key={i} className={playing && beat === i ? 'current' : ''}
                style={{ height: 12 + (n - 250) / 7 }} />
            ))}
          </div>
          <span>{playing ? 'نوار جلو می‌رود' : 'نوار ایستاده است'}</span>
          <button type="button" onClick={() => { unlock(); setPlaying(!playing); }}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? 'مکث' : 'پخش آهنگ'}
          </button>
        </div>
        <div className="song-clue">
          <h5>صدای برنامه</h5>
          <div className="song-level" data-muted={muted} aria-hidden="true">
            {muted ? <VolumeX size={34} /> : <Volume2 size={34} />}
          </div>
          <span>{muted ? 'صدا بسته است' : 'صدا باز است'}</span>
          <button type="button" onClick={() => { unlock(); setMuted(!muted); }}>
            {muted ? 'باز کردن صدا' : 'بستن صدا'}
          </button>
        </div>
        <div className="song-clue">
          <h5>هدفون</h5>
          <div className="song-jack" data-connected={plugged} aria-hidden="true" dir="ltr">
            <i className="song-socket" />
            <i className="song-plug"><b /></i>
            <Headphones size={26} />
          </div>
          <span>{plugged ? 'فیش وصل است' : 'فیش بیرون است'}</span>
          <button type="button" onClick={() => { unlock(); setPlugged(!plugged); }}>
            {plugged ? 'جدا کردن هدفون' : 'وصل کردن هدفون'}
          </button>
        </div>
      </div>
      <output>
        {!playing
          ? 'آهنگ ایستاده است.'
          : muted
            ? 'نوار جلو می‌رود، اما صدای برنامه بسته است.'
            : !plugged
              ? 'برنامه صدا دارد. سیم هدفون هنوز جداست.'
              : audioError
                ? 'معما حل شد! مرورگر نمی‌تواند صدا پخش کند.'
                : 'پیدایش کردی! صدا از برنامه به هدفون رسید.'}
      </output>
    </StoryGame>
  );
}
