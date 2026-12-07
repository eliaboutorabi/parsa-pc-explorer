import React, { useEffect, useRef, useState } from 'react';
import { useGraphicsCheckpoint } from './useGraphicsCheckpoint';
import GraphicsActionButton from './GraphicsActionButton';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

const ticksPerSecond = 60;
const duration = 4;
const finish = duration * ticksPerSecond;
const rates = [10, 30, 60];
const fa = (value) => value.toLocaleString('fa');

export default function FrameRateTracks({ active }) {
  const panel = useRef(null);
  const [tick, setTick] = useGraphicsCheckpoint('fps', 0,
    value => Number.isInteger(value) && value >= 0 && value <= finish);
  const clock = useRef(tick);
  const [auto, setAuto] = useState(false);
  const finished = tick === finish;
  const playing = auto && !finished;
  const seconds = Math.floor(tick / ticksPerSecond);
  const remainder = tick % ticksPerSecond;
  const timeLabel = seconds && remainder ? `${fa(seconds)} ثانیه و ${fa(remainder)} قدم`
    : seconds || !tick ? `${fa(seconds)} ثانیه` : `${fa(remainder)} قدم از ثانیهٔ اول`;

  useEffect(() => {
    if (!active || !playing) return;
    let frame, visible = false;
    function syncClock() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const start = performance.now() - clock.current * 1000 / ticksPerSecond;
      function draw(now) {
        clock.current = Math.max(0, Math.min(finish, (now - start) * ticksPerSecond / 1000));
        setTick(Math.floor(clock.current));
        if (clock.current < finish) frame = requestAnimationFrame(draw);
      }
      frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncClock(); });
    observer.observe(panel.current);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, [active, playing]);

  function rewind() {
    clock.current = 0;
    setTick(0);
    setAuto(false);
  }
  function toggle() {
    if (finished) rewind();
    setAuto(!playing);
  }
  function step() {
    clock.current = Math.min(finish, Math.floor(clock.current) + 1);
    setTick(clock.current);
  }

  return (
    <div className="pw-lab-body graphics-frame-lab" ref={panel}>
      <p className="pw-lab-intro">هر سه توپ از یک جا راه می‌افتند. حدس بزن کدام توپ زودتر به خط شطرنجی می‌رسد. بعد «حرکت توپ‌ها» را بزن. برای تماشای آهسته، مکث کن و «یک قدم زمان» را بزن.</p>
      <div className="graphics-tracks">
        {rates.map(rate => {
          const updates = Math.floor(tick / (ticksPerSecond / rate));
          const percent = updates / (duration * rate) * 100;
          return <div key={rate} className="graphics-track">
            <div className="graphics-track-caption"><strong>{fa(rate)} تصویر در ثانیه</strong>
              <small>{fa(updates)} بار جابه‌جایی</small>
            </div>
            <div className="graphics-rail" dir="ltr" aria-hidden="true">
              <i style={{ left: percent + '%' }} />
            </div>
          </div>;
        })}
      </div>
      <div className="graphics-controls">
        <button className="pw-primary-btn graphics-run" type="button" onClick={toggle}>
          {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'مکث' : finished ? 'دوباره حرکت کن' : tick ? 'ادامهٔ حرکت' : 'حرکت توپ‌ها'}
        </button>
        <GraphicsActionButton className="pw-ghost-btn graphics-step" disabled={playing || finished} onClick={step}>
          <StepForward size={16} /> یک قدم زمان
        </GraphicsActionButton>
        <GraphicsActionButton className="pw-ghost-btn graphics-reset" disabled={!tick && !playing} onClick={rewind}>
          <RotateCcw size={15} /> از اول
        </GraphicsActionButton>
        <output aria-live={playing ? 'off' : 'polite'}>زمان {timeLabel}</output>
      </div>
      <p className="graphics-result">{finished
        ? 'هر سه توپ بعد از ۴ ثانیه با هم به خط پایان رسیدند! توپ بالا را در ۴۰ جای تازه دیدی و توپ پایین را در ۲۴۰ جا. توپ پایین نرم‌تر حرکت کرد چون فاصلهٔ بین دو تصویرش کمتر بود.'
        : 'هر ثانیه را به ۶۰ قدم کوچک تقسیم کردیم. از اول ۶ قدم جلو برو. توپ بالا یک بار، توپ وسط سه بار و توپ پایین شش بار جابه‌جا می‌شوند. حالا ببین هر سه کجای مسیرند.'}</p>
    </div>
  );
}
