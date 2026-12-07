import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

const NOTES = [
  { label: 'دو (C4)', hz: 261.6 },
  { label: 'ر (D4)', hz: 293.7 },
  { label: 'می (E4)', hz: 329.6 },
  { label: 'فا (F4)', hz: 349.2 },
  { label: 'سل (G4)', hz: 392.0 },
  { label: 'لا (A4)', hz: 440.0 },
  { label: 'سی (B4)', hz: 493.9 },
];

/**
 * Interactive Web Audio API Synthesizer & Real-Time DAC + Speaker Cone Visualizer.
 * Lets Parsa HEAR and SEE how binary samples transform into analog voltage waves
 * and vibrating air molecules pushed by a headphone's magnet and diaphragm.
 */
export default function SoundWaveSynthesizer() {
  const [playing, setPlaying] = useState(false);
  const [freq, setFreq] = useState(329.6); // E4
  const [amp, setAmp] = useState(0.65);
  const [retroMode, setRetroMode] = useState(false); // 8-bit square/staircase vs Hi-Fi sine

  const [audioError, setAudioError] = useState(false);
  const panel = useRef(null);
  const canvasRef = useRef(null);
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
      osc.type = retroMode ? 'square' : 'sine';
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
    osc.type = retroMode ? 'square' : 'sine';
    gain.gain.setTargetAtTime(amp * .11, now, .012);
  }, [freq, amp, retroMode]);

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

  // Synchronized 60fps Canvas: Digital Staircase -> Analog DAC Wave -> Vibrating Speaker & Air Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    let raf = 0;

    const draw = (now) => {
      const t = now * 0.001;
      const cycles = (freq / 220) * 2.2;
      const audibleAmp = playing ? amp : 0;
      const waveAmp = audibleAmp * 26;
      const phase = t * (playing ? 6.5 : 2.2);

      ctx.fillStyle = '#0d0906';
      ctx.fillRect(0, 0, W, H);

      // Divider between Waveform (left 390px) and Speaker+Air (right 230px)
      ctx.strokeStyle = 'rgba(212, 163, 89, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(392, 12);
      ctx.lineTo(392, H - 12);
      ctx.stroke();

      // 1. Digital Staircase Samples (Top Left)
      const midTop = 50;
      const sampleCount = retroMode ? 14 : 38;
      const waveW = 360;
      ctx.strokeStyle = '#d4a359';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < sampleCount; i++) {
        const x1 = 16 + (i / sampleCount) * waveW;
        const x2 = 16 + ((i + 1) / sampleCount) * waveW;
        const raw = Math.sin((i / sampleCount) * cycles * Math.PI * 2 - phase);
        const quant = retroMode ? Math.round(raw * 2.5) / 2.5 : raw;
        const y = midTop - quant * waveAmp;
        if (i === 0) ctx.moveTo(x1, y);
        else ctx.lineTo(x1, y);
        ctx.lineTo(x2, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#b3a68f';
      ctx.font = '600 11px Vazirmatn, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        retroMode
          ? '۱. نمونهٔ دیجیتالِ ۸ بیتی (پله‌پله مثل بازی‌های قدیمی)'
          : '۱. نمونه‌های دیجیتالِ ۰ و ۱ (۴۸٬۰۰۰ نمونه در ثانیه)',
        16 + waveW / 2,
        18
      );

      // 2. Smooth Analog DAC Wave (Bottom Left)
      const midBot = 142;
      ctx.strokeStyle = '#67b177';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let px = 0; px <= waveW; px += 2) {
        const norm = px / waveW;
        const raw = Math.sin(norm * cycles * Math.PI * 2 - phase);
        const val = retroMode ? (raw >= 0 ? 0.85 : -0.85) : raw;
        const y = midBot - val * waveAmp;
        if (px === 0) ctx.moveTo(16 + px, y);
        else ctx.lineTo(16 + px, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#97cba1';
      ctx.fillText('۲. موجِ برقیِ آنالوگ پس از تراشهٔ DAC (خروج از فیشِ سبز)', 16 + waveW / 2, 104);

      // 3. Animated Speaker Magnet + Copper Coil + Vibrating Cone + Air Molecules (Right)
      const coneOffset = Math.sin(-phase) * (audibleAmp * 9);
      const spkX = 432;
      const spkY = 104;

      // Magnet
      ctx.fillStyle = '#475569';
      ctx.fillRect(spkX - 24, spkY - 22, 18, 44);
      // Copper coil
      ctx.fillStyle = '#c87d4b';
      ctx.fillRect(spkX - 6 + coneOffset * 0.6, spkY - 13, 14, 26);
      // Vibrating Cone Diaphragm
      ctx.strokeStyle = '#ece5d8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(spkX + 8 + coneOffset, spkY - 12);
      ctx.lineTo(spkX + 30 + coneOffset, spkY - 46);
      ctx.moveTo(spkX + 8 + coneOffset, spkY + 12);
      ctx.lineTo(spkX + 30 + coneOffset, spkY + 46);
      ctx.moveTo(spkX + 30 + coneOffset, spkY - 46);
      ctx.lineTo(spkX + 30 + coneOffset, spkY + 46);
      ctx.stroke();

      // Air molecules compressing & propagating rightward
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 12; col++) {
          const baseX = spkX + 46 + col * 12;
          const baseY = spkY - 40 + row * 20;
          const displacement =
            Math.sin(col * (cycles * 0.45) - phase) * (audibleAmp * 6.5);
          const density =
            0.6 + audibleAmp * 0.4 * Math.cos(col * (cycles * 0.45) - phase);
          ctx.fillStyle = `rgba(103, 177, 119, ${Math.max(0.25, density)})`;
          ctx.beginPath();
          ctx.arc(baseX + displacement, baseY, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#d4a359';
      ctx.textAlign = 'center';
      ctx.fillText('۳. لرزشِ دیافراگم و مولکول‌های هوا', 506, 20);

      if (playing) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [freq, amp, retroMode, playing]);

  return (
    <div className="pw-lab" ref={panel}>
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <Music size={14} aria-hidden="true" />
            آزمایشگاهِ زندهٔ صدا (با تولیدِ صدای واقعی!)
          </span>
          <h4 className="pw-lab-title">یک نت بزن. صدایش را می‌شنوی؟</h4>
        </div>

        <button
          type="button"
          className={playing ? 'pw-danger-btn' : 'pw-primary-btn'}
          onClick={() => (playing ? stopAudio() : startAudio())}
        >
          {playing ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span>{playing ? 'قطعِ صدا' : 'پخشِ صدای زنده'}</span>
        </button>
      </div>

      <div className="pw-lab-body">
        {audioError && <p role="status">مرورگر نتوانست صدا را پخش کند. برای امتحان دوباره یک نت را بزن.</p>}
        <canvas
          ref={canvasRef}
          width={620}
          height={196}
          className="pw-sound-canvas"
        />

        {/* Playable Musical Notes */}
        <div className="pw-piano-row">
          {NOTES.map((n) => (
            <button
              key={n.hz}
              type="button"
              className={`pw-note-btn ${Math.abs(freq - n.hz) < 1 ? 'is-active' : ''}`}
              onClick={() => {
                setFreq(n.hz);
                startAudio(n.hz);
              }}
            >
              <span>{n.label}</span>
              <small dir="ltr">{Math.round(n.hz)} Hz</small>
            </button>
          ))}
        </div>

        <div className="pw-sound-controls">
          <label className="pw-slider-inline">
            <span>زیر و بمی (فرکانس):</span>
            <input
              type="range"
              min="180"
              max="660"
              step="1"
              value={freq}
              onChange={(e) => setFreq(Number(e.target.value))}
              className="pw-range"
            />
            <strong dir="ltr" className="pw-tabular">{Math.round(freq)} Hz</strong>
          </label>

          <label className="pw-slider-inline">
            <span>بلندیِ موج (دامنه):</span>
            <input
              type="range"
              min="0.15"
              max="1"
              step="0.05"
              value={amp}
              onChange={(e) => setAmp(Number(e.target.value))}
              className="pw-range"
            />
            <strong className="pw-tabular">{Math.round(amp * 100)}٪</strong>
          </label>

          <button
            type="button"
            className={`pw-pill-btn ${retroMode ? 'is-active' : ''}`}
            onClick={() => setRetroMode((v) => !v)}
          >
            {retroMode ? 'کیفیت: ۸ بیتی (بازیِ قدیمیِ ماریو)' : 'کیفیت: استودیوییِ ۴۸kHz (موجِ نرم)'}
          </button>
        </div>
      </div>
    </div>
  );
}
