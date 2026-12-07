import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, Square, Music, KeyboardMusic } from 'lucide-react';
import './learningLabs.css';
import './soundWave.css';

const NOTES = [
  { label: 'دو', code: 'C4', hz: 261.6 },
  { label: 'ر', code: 'D4', hz: 293.7 },
  { label: 'می', code: 'E4', hz: 329.6 },
  { label: 'فا', code: 'F4', hz: 349.2 },
  { label: 'سل', code: 'G4', hz: 392.0 },
  { label: 'لا', code: 'A4', hz: 440.0 },
  { label: 'سی', code: 'B4', hz: 493.9 },
];

const fa = n => Math.round(n).toLocaleString('fa');
const COLUMNS = Array.from({ length: 9 }, (_, i) => i);

function SoundDiagram({ freq, amp, squareWave, playing }) {
  const samples = useRef(null);
  const dots = useRef(null);
  const electrical = useRef(null);
  const cone = useRef(null);
  const air = useRef(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf;
    const level = playing ? amp : 0;

    function render(now) {
      // The horizontal axis is a fixed 10 ms window. Slow time down so a child
      // can follow one diaphragm stroke and the travelling air compression.
      const phase = motion.matches ? .6 : now * .001 * (freq / 330) * Math.PI * 2;
      function wave(time) {
        const sine = Math.sin((time * freq * .01 * Math.PI * 2) - phase);
        return squareWave ? (sine >= 0 ? 1 : -1) : sine;
      }

      let stems = '', points = '', line = '';
      for (let i = 0; i < 28; i++) {
        const fraction = i / 27;
        const x = 12 + fraction * 176;
        const y = 50 - wave(fraction) * level * 33;
        stems += `M${x} 50V${y}`;
        points += `M${x} ${y}h.01`;
      }
      for (let i = 0; i <= 176; i++) {
        line += `${i === 0 ? 'M' : 'L'}${12 + i} ${50 - wave(i / 176) * level * 33}`;
      }
      samples.current.setAttribute('d', stems);
      dots.current.setAttribute('d', points);
      electrical.current.setAttribute('d', line);
      cone.current.setAttribute('transform', `translate(${wave(0) * level * 5} 0)`);
      for (const i of COLUMNS) {
        const displacement = wave(i / 31) * level * 4.5;
        air.current.children[i].setAttribute('transform', `translate(${displacement} 0)`);
      }
      if (level > 0 && !motion.matches) raf = requestAnimationFrame(render);
    }

    function restart() {
      cancelAnimationFrame(raf);
      render(performance.now());
    }
    restart();
    motion.addEventListener('change', restart);
    return () => {
      cancelAnimationFrame(raf);
      motion.removeEventListener('change', restart);
    };
  }, [freq, amp, squareWave, playing]);

  const guides = <path className="sound-guides" d="M12 25H188 M12 50H188 M12 75H188" />;
  return (
    <div className="sound-diagram">
      <figure>
        <svg viewBox="0 0 200 100" aria-hidden="true">
          {guides}
          <path ref={samples} className="sound-stems" />
          <path ref={dots} className="sound-dots" />
        </svg>
        <figcaption><strong>۱. نمونه‌های صدا</strong>هر نقطه یک عدد است. عددها جای موج را در چند لحظه نشان می‌دهند.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 200 100" aria-hidden="true">
          {guides}
          <path ref={electrical} className="sound-electric" />
        </svg>
        <figcaption><strong>۲. پیام برقی</strong>تراشه‌ی صدا از روی عددها یک پیام برقی می‌سازد و به هدفون می‌فرستد.</figcaption>
      </figure>
      <figure>
        <svg viewBox="0 0 200 100" aria-hidden="true">
          <rect x="8" y="33" width="25" height="34" rx="5" fill="#67718b" />
          <g ref={cone}>
            <path d="M29 41H48L74 18Q81 15 81 24V76Q81 85 74 82L48 59H29Z" className="sound-cone" />
            <path d="M77 23V77" className="sound-cone-rim" />
            <path d="M36 40V60 M40 40V60 M44 40V60" className="sound-coil" />
          </g>
          <g ref={air} className="sound-air">{COLUMNS.map(i => (
            <g key={i}>{[34,50,66].map(y => <circle key={y} cx={96 + i * 11} cy={y} r="2.3" />)}</g>
          ))}</g>
        </svg>
        <figcaption><strong>۳. لرزش هوا</strong>صفحه‌ی هدفون جلو و عقب می‌رود. با هر لرزش، هوای کنارش هم تکان می‌خورد.</figcaption>
      </figure>
    </div>
  );
}

export default function SoundWaveSynthesizer() {
  const [playing, setPlaying] = useState(false);
  const [freq, setFreq] = useState(329.6); // E4
  const [amp, setAmp] = useState(0.65);
  const [squareWave, setSquareWave] = useState(false);

  const [audioError, setAudioError] = useState(false);
  const panel = useRef(null);

  const context = useRef(null);
  const voice = useRef(null);
  const request = useRef(0);

  const stopAudio = useCallback(() => {
    ++request.current;
    const note = voice.current;
    voice.current = null;
    if (note) {
      const now = note.gain.context.currentTime;
      note.gain.gain.cancelScheduledValues(now);
      note.gain.gain.setTargetAtTime(0, now, .005);
      note.osc.stop(now + .03);
    }
    setPlaying(false);
  }, []);

  async function startAudio(targetFreq = freq) {
    const sequence = ++request.current;
    setAudioError(false);
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      context.current ||= new Audio();
      const ctx = context.current;
      if (ctx.state !== 'running') await ctx.resume();
      if (sequence !== request.current) return;
      if (voice.current) {
        voice.current.osc.frequency.setTargetAtTime(targetFreq, ctx.currentTime, .012);
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = squareWave ? 'square' : 'sine';
      osc.frequency.value = targetFreq;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.setTargetAtTime(amp * .11, ctx.currentTime, .008);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start();
      voice.current = { osc, gain };
      setPlaying(true);
    } catch {
      if (request.current !== sequence) return;
      stopAudio();
      setAudioError(true);
    }
  }

  useEffect(() => {
    if (!voice.current) return;
    const { osc, gain } = voice.current;
    const now = osc.context.currentTime;
    osc.frequency.setTargetAtTime(freq, now, .012);
    osc.type = squareWave ? 'square' : 'sine';
    gain.gain.setTargetAtTime(amp * .11, now, .012);
  }, [freq, amp, squareWave]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stopAudio();
    });
    observer.observe(panel.current);
    const onVisibility = () => { if (document.hidden) stopAudio(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', stopAudio);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', stopAudio);
      stopAudio();
      context.current?.close().catch(() => {});
      context.current = null;
    };
  }, [stopAudio]);

  function playNeighbor(event, index) {
    const moves = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: NOTES.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + NOTES.length) % NOTES.length;
    event.currentTarget.parentNode.children[next].focus();
    setFreq(NOTES[next].hz);
    startAudio(NOTES[next].hz);
  }

  return (
    <div className="pw-lab learning-lab sound-lab" ref={panel} id="sound-piano"
      data-book-title="نت زدن با کلیدهای پیانو"
      data-book-aliases="پیانو|پیانوی مجازی|نت|نت‌ها|نت موسیقی|هرتز|فرکانس|زیر و بمی|piano|note|notes|pitch|Hz|frequency|synthesizer">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker"><Music size={15} aria-hidden="true" />کارگاه صدا</span>
          <h4 className="pw-lab-title">یک نت بزن و لرزشش را ببین</h4>
        </div>
        <button type="button" className="pw-primary-btn sound-play" aria-pressed={playing}
          onClick={() => playing ? stopAudio() : startAudio()}>
          {playing ? <Square size={15} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
          {playing ? (amp === 0 ? 'توقف نت' : 'قطع صدا') : 'پخش صدا'}
        </button>
      </div>
      <div className="pw-lab-body">
        {audioError && <p role="status">مرورگر نتوانست صدا را پخش کند. برای امتحان دوباره یک نت را بزن.</p>}
        <p className="pw-lab-intro">روی «دو» بزن. بعد «سی» را امتحان کن و به فاصله‌ی موج‌ها نگاه کن. نت زیرتر در همان زمان بیشتر می‌لرزد. اینجا حرکت را آهسته می‌بینی.</p>
        <div className="sound-instrument">
          <div className="pw-piano-row" role="group" aria-label="هفت نت موسیقی" dir="ltr">
            {NOTES.map((note, i) => {
              const selected = Math.abs(freq - note.hz) < .51;
              return (
                <button type="button" key={note.code}
                  className={'pw-note-btn' + (selected ? ' is-active' : '')}
                  aria-pressed={selected} aria-label={`نت ${note.label}، ${fa(note.hz)} هرتز`}
                  onKeyDown={e => playNeighbor(e, i)}
                  onClick={() => { setFreq(note.hz); startAudio(note.hz); }}>
                  <span>{note.label}</span><small>{note.code}</small>
                </button>
              );
            })}
          </div>
          <p className="sound-key-hint"><KeyboardMusic size={15} aria-hidden="true" />روی کلیدها، با پیکان چپ و راست هم می‌توانی نت بزنی.</p>
        </div>
        <SoundDiagram freq={freq} amp={amp} squareWave={squareWave} playing={playing} />
        <div className="sound-settings">
          <label>
            <span>زیر و بمی <output>{fa(freq)} هرتز</output></span>
            <input className="pw-range" type="range" min="180" max="660" step="1"
              aria-label="زیر و بمی صدا" aria-valuetext={fa(freq) + ' هرتز'}
              value={Math.round(freq)} onChange={e => setFreq(Number(e.target.value))} />
          </label>
          <label>
            <span>بلندی صدا <output>{amp === 0 ? '۰٪ · بی‌صدا' : fa(amp * 100) + '٪'}</output></span>
            <input className="pw-range" type="range" min="0" max="1" step=".05"
              aria-label="بلندی صدا" aria-valuetext={amp === 0 ? 'صفر درصد، بی‌صدا' : fa(amp * 100) + ' درصد'}
              value={amp} onChange={e => setAmp(Number(e.target.value))} />
          </label>
          <fieldset>
            <legend>شکل موج</legend>
            <div className="sound-wave-choices">
              {[[false,'نرم'],[true,'چهارگوش']].map(([square,name]) => (
                <button type="button" key={name} className="pw-ghost-btn" aria-pressed={squareWave === square}
                  onClick={() => setSquareWave(square)}>
                  <svg viewBox="0 0 24 16" width="22" height="16" aria-hidden="true">
                    <path d={square ? 'M1 12V4H9V12H16V4H23' : 'M1 9Q4 -1 8 8T16 8T23 7'} />
                  </svg>{name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
