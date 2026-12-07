import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Music2, Pause, Play, X } from 'lucide-react';
import { StoryGame } from './StoryGame';
import './soundPostcard.css';

const DURATION = 2;
const BARS = 64;
const seconds = value => value.toLocaleString('fa-IR', { maximumFractionDigits: 2 });

function makeClip(samples, rate) {
  const peaks = new Float32Array(BARS);
  let loudest = 0;
  for (let i = 0; i < samples.length; i++) {
    const bar = Math.floor(i * BARS / samples.length);
    const level = Math.abs(samples[i]);
    peaks[bar] = Math.max(peaks[bar], level);
    if (level > Math.abs(samples[loudest])) loudest = i;
  }
  return { samples, rate, peaks, loudest };
}

function sampleTune() {
  const rate = 12000;
  const samples = new Float32Array(rate * DURATION);
  for (const [start, hz, level] of [[.12, 262, .28], [.75, 330, .095], [1.4, 392, .23]]) {
    for (let i = 0; i < rate * .38; i++) {
      const envelope = Math.sin(Math.PI * i / (rate * .38)) ** 2;
      samples[Math.round(start * rate) + i] = level * envelope * Math.sin(2 * Math.PI * hz * i / rate);
    }
  }
  return makeClip(samples, rate);
}

function SampleDetail({ clip, cursor, playing, onFindPeak }) {
  const [open, setOpen] = useState(false);
  const count = Math.round(.005 * clip.rate);
  const start = Math.min(Math.round(cursor * clip.rate), clip.samples.length - count);
  const trace = open ? Array.from(clip.samples.subarray(start, start + count), (sample, i) =>
    (i ? 'L' : 'M') + (i * 640 / (count - 1)).toFixed(1) + ',' + (50 - 45 * sample).toFixed(1)
  ).join(' ') : '';
  const readings = open ? [['اول', 0], ['میانه', Math.floor(count / 2)], ['آخر', count - 1]].map(([label, i]) => ({
    label, x: i * 640 / (count - 1), value: clip.samples[start + i],
  })) : [];
  return (
    <details className="postcard-detail" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>عددهای پشت این صدا را از نزدیک ببین</summary>
      {open && <>
        <p>هر بار که کامپیوتر صدا را اندازه می‌گیرد، یک عدد برمی‌دارد. این خط از روی {count.toLocaleString('fa-IR')} عددِ پشت سر هم در پنج‌هزارمِ ثانیه کشیده شده. خط وسط یعنی صفر.</p>
        <svg className="postcard-samples" data-start={start} viewBox="-4 0 648 100" preserveAspectRatio="none" role="img" aria-label="موجِ پنج‌هزارم ثانیه از صدای انتخاب‌شده">
          <path className="postcard-guides" d="M0 50H640 M160 0V100 M320 0V100 M480 0V100"/>
          <path className="postcard-trace" d={trace}/>
          {readings.map(({ label, x, value }) => <circle key={label} className="postcard-sample-point"
            cx={x} cy={50 - 45 * value} r="3" />)}
        </svg>
        <div className="postcard-readings" dir="ltr">
          {readings.map(({ label, value }) => {
            const n = Math.round(value * 100) || 0;
            return <span key={label} dir="rtl">{label} <bdi dir="ltr">{n > 0 ? '+' : n < 0 ? '−' : ''}{Math.abs(n).toLocaleString('fa-IR')}</bdi></span>;
          })}
        </div>
        <p>عددِ سه نقطه را روی مقیاسِ <bdi dir="ltr">−۱۰۰</bdi> تا <bdi dir="ltr">+۱۰۰</bdi> می‌بینی. بالای خطِ وسط مثبت است و پایینش منفی.</p>
        <div className="postcard-detail-controls">
          <button type="button" disabled={playing} onClick={onFindPeak}>برو به بلندترین صدا</button>
          <span>با نوارِ زمان، جای دیگری را نگاه کن.</span>
        </div>
      </>}
    </details>
  );
}

export default function SoundPostcard() {
  const [sample] = useState(sampleTune);
  const [recording, setRecording] = useState(null);
  const [source, setSource] = useState('sample');
  const [mode, setMode] = useState('idle');
  const [cursor, setCursor] = useState(0);
  const [livePeaks, setLivePeaks] = useState(null);
  const [notice, setNotice] = useState('');
  const panel = useRef(null);
  const session = useRef({ epoch: 0 });
  const clip = source === 'recorded' && recording ? recording : sample;
  const recordingNow = mode === 'recording' || mode === 'asking';
  const peaks = mode === 'recording' && livePeaks ? livePeaks : clip.peaks;

  const stop = useCallback(() => {
    const s = session.current;
    s.epoch++;
    s.capturing = false;
    cancelAnimationFrame(s.frame);
    clearTimeout(s.captureTimeout);
    if (s.player) {
      s.player.onended = null;
      s.player.stop();
      s.player.disconnect();
      s.player = null;
    }
    s.stream?.getTracks().forEach(track => track.stop());
    s.stream = null;
    s.input?.disconnect();
    s.worklet?.disconnect();
    if (s.worklet) s.worklet.port.close();
    s.worklet = s.input = null;
    setMode('idle');
    setLivePeaks(null);
  }, []);

  useEffect(() => {
    function leave() {
      if (session.current.capturing) {
        setCursor(0);
        setNotice('ضبطِ نیمه‌کاره متوقف شد. صدای قبلی هنوز اینجاست.');
      }
      stop();
    }
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) leave(); });
    observer.observe(panel.current);
    const hide = () => { if (document.hidden) leave(); };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', leave);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', leave);
      stop();
      session.current.audio?.close().catch(() => {});
      session.current.audio = null;
    };
  }, [stop]);

  async function audioContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    const audio = session.current.audio ||= new Audio();
    if (audio.state !== 'running') await audio.resume();
    return audio;
  }

  async function play() {
    stop();
    setNotice('');
    const s = session.current;
    const request = s.epoch;
    try {
      const ctx = await audioContext();
      if (request !== s.epoch) return;
      const buffer = ctx.createBuffer(1, clip.samples.length, clip.rate);
      buffer.copyToChannel(clip.samples, 0);
      const player = ctx.createBufferSource();
      player.buffer = buffer;
      player.connect(ctx.destination);
      s.player = player;
      const offset = cursor >= DURATION ? 0 : cursor;
      const start = ctx.currentTime;
      player.onended = () => {
        if (s.player !== player) return;
        cancelAnimationFrame(s.frame);
        player.disconnect();
        s.player = null;
        setCursor(DURATION);
        setMode('idle');
      };
      function draw() {
        setCursor(Math.min(DURATION, offset + ctx.currentTime - start));
        s.frame = requestAnimationFrame(draw);
      }
      player.start(0, offset);
      setMode('playing');
      draw();
    } catch {
      if (request === s.epoch) { stop(); setNotice('مرورگر نتوانست صدا را پخش کند. دوباره امتحان کن.'); }
    }
  }

  async function record() {
    stop();
    setNotice('');
    setMode('asking');
    const s = session.current;
    s.capturing = true;
    const request = s.epoch;
    try {
      const ctx = await audioContext();
      if (request !== s.epoch) return;
      if (!ctx.audioWorklet || !navigator.mediaDevices?.getUserMedia) throw Error();
      if (!s.moduleReady) {
        await ctx.audioWorklet.addModule(new URL('./audio/capture-two-seconds.js', document.baseURI));
        s.moduleReady = true;
      }
      if (request !== s.epoch) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 }, video: false });
      if (request !== s.epoch) { stream.getTracks().forEach(track => track.stop()); return; }
      s.stream = stream;
      const worklet = new AudioWorkletNode(ctx, 'parsa-two-seconds', { channelCount: 1, channelCountMode: 'explicit' });
      s.worklet = worklet;
      const interrupted = () => {
        if (request !== s.epoch) return;
        stop();
        setCursor(0);
        setNotice('ضبط قطع شد. می‌توانی دوباره ضبط کنی یا نمونه را بشنوی.');
      };
      // Release the microphone if the audio device stops delivering frames.
      s.captureTimeout = setTimeout(interrupted, 4000);
      worklet.onprocessorerror = interrupted;
      stream.getAudioTracks()[0].onended = interrupted;
      worklet.port.onmessage = ({ data }) => {
        if (request !== s.epoch) return;
        if (data.samples) {
          stop();
          setRecording(makeClip(data.samples, data.rate));
          setSource('recorded');
          setCursor(0);
          setNotice('ضبط شد. «پخش» را بزن تا همان دو ثانیه را بشنوی.');
        } else {
          setLivePeaks(data.peaks);
          setCursor(data.seconds);
        }
      };
      s.input = ctx.createMediaStreamSource(stream);
      s.input.connect(worklet);
      worklet.connect(ctx.destination);
      setLivePeaks(new Float32Array(BARS));
      setCursor(0);
      setMode('recording');
    } catch {
      if (request !== s.epoch) return;
      stop();
      setNotice('میکروفون باز نشد. با دکمه‌ی «پخش» می‌توانی صدای روی صفحه را بشنوی.');
    }
  }

  function choose(next) {
    stop();
    setSource(next);
    setCursor(0);
    setNotice('');
  }

  return (
    <StoryGame name="sound-postcard" title="دو ثانیه صدا را ببین"
      searchTitle="ضبط صدا با میکروفون"
      searchAliases="ضبط|ضبط صدا|ضبط صوت|صدای من|میکروفون|میکروفن|کارت پستال صوتی|mic|microphone|record|recording|voice recorder|voice recording|audio recording|sound postcard"
      prompt="سه نت نمونه را پخش کن. کدام نت آرام‌تر است؟ اگر خواستی «با میکروفون ضبط کن» را بزن و دو بار بگو «سلام». صدایت فقط در همین صفحه می‌ماند.">
      <div className="postcard" ref={panel}>
        <div className="postcard-plot" role="img" aria-label={mode === 'recording' ? 'بلندی صدای در حال ضبط' : 'بلندی صدا در دو ثانیه'}>
          <svg viewBox="0 0 640 110" preserveAspectRatio="none" aria-hidden="true">
            <path className="postcard-guides" d="M0 54H640 M160 10V98 M320 10V98 M480 10V98" />
            {Array.from(peaks, (peak, i) => {
              const height = 2 + Math.min(1, peak) * 96;
              return <rect key={i} x={i * 10 + 2} y={54 - height / 2} width="6" height={height} rx="3" className="postcard-bar" />;
            })}
            <path className="postcard-needle" d={`M${Math.max(1, Math.min(639, 640 * cursor / DURATION))} 5v97`}/>
          </svg>
          <div className="postcard-axis" aria-hidden="true" dir="ltr"><span>۰</span><span>۱</span><span dir="rtl">۲ ثانیه</span></div>
        </div>
        <div className="postcard-buttons">
          <button type="button" className="postcard-play" disabled={recordingNow} onClick={mode === 'playing' ? stop : play}>
            {mode === 'playing' ? <Pause size={16}/> : <Play size={16}/>} {mode === 'playing' ? 'مکث' : 'پخش'}
          </button>
          <button type="button" onClick={recordingNow ? () => { stop(); setCursor(0); setNotice('ضبط لغو شد.'); } : record}>
            {recordingNow ? <X size={16}/> : <Mic size={16}/>} {recordingNow ? 'لغو ضبط' : 'با میکروفون ضبط کن'}
          </button>
          {recording && <div className="postcard-sources" role="group" aria-label="انتخاب صدا">
            <button type="button" aria-pressed={source === 'sample'} onClick={() => choose('sample')}><Music2 size={15}/> سه نت نمونه</button>
            <button type="button" aria-pressed={source === 'recorded'} onClick={() => choose('recorded')}><Mic size={15}/> صدای من</button>
          </div>}
        </div>
        <label className="postcard-position"><span>شروع پخش از</span>
          <input className="pw-range" type="range" dir="ltr" min="0" max={DURATION} step=".05" value={cursor}
            disabled={recordingNow || mode === 'playing'} onChange={e => setCursor(Number(e.target.value))}
            aria-valuetext={seconds(cursor) + ' ثانیه'}/>
          <span>{seconds(cursor)} ثانیه</span>
        </label>
        <p role="status">{mode === 'asking' ? 'برای ضبط، مرورگر اجازه‌ی میکروفون را می‌پرسد.' : mode === 'recording' ? 'حالا حرف بزن. میکروفون بعد از دو ثانیه خاموش می‌شود.' : notice || 'ستون بلندتر یعنی صدا در آن لحظه قوی‌تر بوده. فاصله‌ی دو صدا را پیدا کن.'}</p>
        {!recordingNow && <SampleDetail clip={clip} cursor={cursor} playing={mode === 'playing'}
          onFindPeak={() => setCursor(clip.loudest / clip.rate)} />}
      </div>
    </StoryGame>
  );
}
