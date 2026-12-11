import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Headphones, Music2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { fa, StoryGame } from './StoryGame';
import './soundDetective.css';

const notes = [262, 330, 392, 523, 392, 330, 294, 262];
const mysteries = [{ muted: true, plugged: false }, { muted: true, plugged: true }, { muted: false, plugged: false }];

export default function SoundDetective() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [plugged, setPlugged] = useState(false);
  const [beat, setBeat] = useState(0);
  const [mystery, setMystery] = useState(0);
  const [solved, setSolved] = useState(false);
  const [audioState, setAudioState] = useState('idle');
  const ctx = useRef(null),
    panel = useRef(null);
  const playButton = useRef(null);
  const focusNewMystery = useRef(false);
  const works = playing && !muted && plugged;
  useLayoutEffect(() => {
    if (focusNewMystery.current) {
      playButton.current.focus();
      focusNewMystery.current = false;
    }
  }, [mystery]);
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      setAudioState('unavailable');
      return;
    }
    try {
      ctx.current ||= new Audio();
      ctx.current
        .resume()
        .then(() => setAudioState('ready'))
        .catch(() => setAudioState('unavailable'));
    } catch {
      setAudioState('unavailable');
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
    const pause = () => setPlaying(false);
    const timer = setInterval(() => setBeat((b) => (b + 1) % notes.length), 460);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false);
    });
    observer.observe(panel.current);
    const book = panel.current.closest('main');
    const drawerObserver = new MutationObserver(() => {
      if (book.inert) pause();
    });
    if (book) drawerObserver.observe(book, { attributes: true, attributeFilter: ['inert'] });
    const hide = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', pause);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      drawerObserver.disconnect();
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', pause);
    };
  }, [playing]);
  useEffect(() => {
    if (!works) return;
    setSolved(true);
    const audio = ctx.current;
    if (audioState !== 'ready' || audio?.state !== 'running') return;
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
  }, [beat, works, audioState]);

  function nextMystery() {
    const next = (mystery + 1) % mysteries.length;
    focusNewMystery.current = true;
    setMystery(next);
    setPlaying(false);
    setBeat(0);
    setMuted(mysteries[next].muted);
    setPlugged(mysteries[next].plugged);
    setSolved(false);
  }
  return (
    <StoryGame
      name="silent-song"
      title="پرونده‌ی آهنگ بی‌صدا"
      searchAliases="آهنگ بی‌صدا|آزمایش هدفون|معمای صدا|sound detective|silent song|sound mystery"
      prompt="آهنگ را پخش کن. اگر نوار جلو می‌رود ولی چیزی نمی‌شنوی، دنبالِ راهِ صدا بگرد. دکمه‌ی صدا را ببین و فیش را تا هدفون دنبال کن."
    >
      <div className="song-mystery-bar">
        <span id="sound-mystery-number">معمای {fa(mystery + 1)} از {fa(mysteries.length)}</span>
        <button type="button" disabled={!solved} onClick={nextMystery}><RotateCcw size={15} aria-hidden="true"/>معمای بعدی</button>
      </div>
      <div className="story-player" ref={panel}>
        <div className="song-clue">
          <h5>آهنگ</h5>
          <div className="story-beats" aria-hidden="true">
            {notes.map((n, i) => (
              <i key={i} className={beat === i ? 'current' : ''}
                style={{ height: 12 + (n - 250) / 7 }} />
            ))}
          </div>
          <span>{playing ? 'نوار جلو می‌رود' : 'نوار ایستاده است'}</span>
          <button ref={playButton} type="button" aria-describedby="sound-mystery-number" aria-pressed={playing} onClick={() => { if (!playing) unlock(); setPlaying(!playing); }}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? 'مکث' : 'پخش آهنگ'}
          </button>
        </div>
        <div className="song-clue">
          <h5>صدای برنامه</h5>
          <div className="song-level" data-muted={muted} data-signal={playing && !muted} aria-hidden="true">
            {muted ? <VolumeX size={34} /> : <Volume2 size={34} />}
          </div>
          <span>{muted ? 'صدا بسته است' : 'صدا باز است'}</span>
          <button type="button" aria-pressed={!muted} onClick={() => { if (muted) unlock(); setMuted(!muted); }}>
            {muted ? 'باز کردن صدا' : 'بستن صدا'}
          </button>
        </div>
        <div className="song-clue">
          <h5>هدفون</h5>
          <div className="song-jack" data-connected={plugged} data-signal={works} aria-hidden="true" dir="ltr">
            <i className="song-socket" />
            <i className="song-plug"><b /></i>
            <Headphones size={26} />
            {works && <Music2 className="song-output-note" size={15} />}
          </div>
          <span>{works ? 'نت به هدفون رسید' : plugged ? 'فیش وصل است' : 'فیش بیرون است'}</span>
          <button type="button" aria-pressed={plugged} onClick={() => { if (!plugged) unlock(); setPlugged(!plugged); }}>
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
              : audioState === 'unavailable'
                ? 'معما حل شد! نت کنار هدفون یعنی راهِ صدا وصل است. این مرورگر نمی‌تواند آهنگ را پخش کند.'
                : audioState === 'ready' ? 'پیدایش کردی! صدا از برنامه به فیش و از فیش به هدفون رسید.' : 'راهِ صدا آماده است.'}
      </output>
    </StoryGame>
  );
}
