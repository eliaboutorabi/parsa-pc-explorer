import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Clock3, Headphones, Mail, PackageOpen, Pause, Play, RotateCcw, Send, Volume2, VolumeX } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';

export { default as MouseGame } from './MouseGame';

const packetOrder = [2, 0, 3, 1];
const portraitPreview = './illustrations/previews/parsa-and-robot-512.webp';

function packetPosition(piece) {
  return (piece % 2 ? '100%' : '0%') + ' ' + (piece > 1 ? '100%' : '0%');
}

function PacketOrder({ label, pieces }) {
  return <div className="packet-order">
    <span>{label}</span>
    {pieces.length ? <ol aria-label={label}>{pieces.map(piece => <li key={piece}>{fa(piece + 1)}</li>)}</ol> : <span>هنوز هیچ‌کدام</span>}
  </div>;
}

export function EnvelopeGame() {
  const [mail, setMail] = useState(null);
  const firstPacket = useRef(null);
  const packButton = useRef(null);
  const tray = useRef(null);
  const focusAfterRelease = useRef(false);
  const packed = mail !== null;
  const count = mail?.arrived.length || 0;
  const finished = count === packetOrder.length;
  const lastPiece = mail?.arrived.at(-1);
  const held = mail?.held;
  const waiting = held != null;

  useEffect(() => {
    if (packed) firstPacket.current?.focus({ preventScroll: true });
  }, [packed]);
  useEffect(() => {
    if (finished) packButton.current?.focus({ preventScroll: true });
    else if (!waiting && focusAfterRelease.current) tray.current?.querySelector('button[aria-disabled=false]')?.focus({ preventScroll: true });
    if (!waiting) focusAfterRelease.current = false;
  }, [finished, waiting]);

  function send(piece) {
    setMail(current => {
      if (!current || current.sent.includes(piece)) return current;
      const sent = [...current.sent, piece];
      if (current.holdNext) return { ...current, sent, holdNext: false, held: piece };
      return { ...current, sent, arrived: [...current.arrived, piece] };
    });
  }
  function release() {
    focusAfterRelease.current = true;
    setMail(current => current?.held != null
      ? { ...current, held: null, arrived: [...current.arrived, current.held] } : current);
  }

  let feedback = 'دوست پارسا هنوز منتظر عکس است.';
  if (finished) feedback = 'عکس کامل شد! شماره‌ی هر پاکت به دوست پارسا گفت تکه را در کدام خانه بگذارد.';
  else if (waiting && mail.sent.at(-1) === held) feedback = `پاکت ${fa(held + 1)} راه افتاد و هنوز نرسیده. ${mail.sent.length < 4 ? 'یک پاکت دیگر بفرست و ببین کدام زودتر می‌رسد.' : 'پاکت منتظر را برسان تا عکس کامل شود.'}`;
  else if (count) feedback = `پاکت ${fa(lastPiece + 1)} در خانه‌ی ${fa(lastPiece + 1)} نشست. ${fa(count)} از ۴ تکه رسیده است.`;
  else if (packed) feedback = 'حالا یکی از چهار پاکت را بفرست.';

  return (
    <StoryGame name="envelopes" title="عکس را با چهار پاکت بفرست" searchAliases="بسته‌های عکس|تکه‌های عکس|پاکت‌های عکس|ترتیب بسته‌ها|photo packets"
      prompt="عکس پارسا را چهار تکه کن. برای آزمایش، یک پاکت را در راه نگه دار و بعد پاکت دیگری بفرست. کدام زودتر به دست دوستش می‌رسد؟">
      {packed && <div className="packet-delay-controls">
        {waiting ? <button type="button" className="packet-release" onClick={release}>
          <Send size={15} aria-hidden="true" />پاکت {fa(held + 1)} را به مقصد برسان
        </button> : !finished && <label><input type="checkbox" checked={mail.holdNext}
          onChange={event => { const checked = event.target.checked; setMail(current => ({ ...current, holdNext: checked })); }} />
          پاکت بعدی در راه بماند</label>}
      </div>}
      <div className="story-post">
        <div className="packet-station">
          <h5><Send size={17} aria-hidden="true" /> پیش پارسا</h5>
          {packed ? <div className="packet-tray" ref={tray}>
            {packetOrder.map((piece, i) => {
              const sent = mail.sent.includes(piece), arrived = mail.arrived.includes(piece);
              return <button key={piece} type="button" ref={i === 0 ? firstPacket : undefined}
                className="packet-envelope" data-waiting={sent && !arrived} aria-disabled={sent} tabIndex={sent ? -1 : 0}
                aria-label={'پاکت ' + fa(piece + 1) + (arrived ? ' رسید' : sent ? ' در راه' : ' را بفرست')}
                onClick={() => send(piece)}>
                <span className="packet-stamp" aria-hidden="true" style={{ backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) }} />
                {arrived ? <Check size={18} aria-hidden="true" /> : sent ? <Clock3 size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
                <span>پاکت {fa(piece + 1)}</span>
              </button>;
            })}
          </div> : <img className="packet-source" src={portraitPreview} alt="عکس کامل پارسا پشت کامپیوتر" loading="lazy" width="512" height="560" />}
        </div>
        <div className="packet-route" aria-hidden="true">
          <ArrowLeft size={22} />
          {(waiting || count > 0) && <span data-waiting={waiting} key={waiting ? 'held' : lastPiece}>{fa((waiting ? held : lastPiece) + 1)}</span>}
        </div>
        <div className="packet-station">
          <h5><PackageOpen size={17} aria-hidden="true" /> پیش دوستش</h5>
          <div className="story-post-picture" dir="ltr" role="img"
            aria-label={finished ? 'عکس کامل به دوست پارسا رسید' : fa(count) + ' تکه از چهار تکه رسیده'}>
            {[0, 1, 2, 3].map(piece => (
              <span key={piece} className={mail?.arrived.includes(piece) ? 'revealed' : ''}
                style={mail?.arrived.includes(piece) ? { backgroundImage: `url(${portraitPreview})`, backgroundPosition: packetPosition(piece) } : undefined}>
                {!mail?.arrived.includes(piece) && fa(piece + 1)}
              </span>
            ))}
          </div>
        </div>
      </div>
      {packed && <div className="packet-orders">
        <PacketOrder label="ترتیب فرستادن" pieces={mail.sent} />
        <PacketOrder label="ترتیب رسیدن" pieces={mail.arrived} />
      </div>}
      <div className="packet-footer">
        <button ref={packButton} type="button" onClick={() => setMail(packed ? null : { sent: [], arrived: [], held: null, holdNext: false })}>
          {packed ? <RotateCcw size={16} aria-hidden="true" /> : <Mail size={16} aria-hidden="true" />}
          {packed ? 'از اول بازی کن' : 'عکس را چهار تکه کن'}
        </button>
        <output>{feedback}</output>
      </div>
    </StoryGame>
  );
}

export { default as PainterGame } from './PainterGame';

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
