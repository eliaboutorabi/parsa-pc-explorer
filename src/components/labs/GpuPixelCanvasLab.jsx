import React, { useState, useEffect, useId, useRef } from 'react';
import { MonitorPlay, Palette, Gauge, Play, Pause } from 'lucide-react';
import PixelRace from './PixelRace';
import './learningLabs.css';
import './graphicsLab.css';

const fa = (number) => number.toLocaleString('fa');
const tabs = [
  { id: 'race', label: 'مسابقه‌ی نقاشی', title: 'کدام نقاش زودتر تصویر را رنگ می‌کند؟', Icon: Play },
  { id: 'rgb', label: 'ترکیب سه نور', title: 'با سه چراغ چه رنگی می‌سازی؟', Icon: Palette },
  { id: 'fps', label: 'حرکت توپ', title: 'چرا حرکت یک توپ نرم‌تر دیده می‌شود؟', Icon: Gauge },
];

const channels = ['قرمز', 'سبز', 'آبی'];
const presets = [
  { name: 'زرد', values: [255,255,0] }, { name: 'سفید', values: [255,255,255] },
  { name: 'فیروزه‌ای', values: [0,225,240] }, { name: 'بنفش', values: [175,75,245] },
  { name: 'خاموش', values: [0,0,0] },
];

function ColorMixer({ values, setValues }) {
  const selected = presets.find(preset => preset.values.every((v, i) => v === values[i]));
  const hex = '#' + values.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  return (
    <div className="pw-lab-body">
      <p className="pw-lab-intro">به سه چراغ از نزدیک نگاه کن. با کم و زیاد کردن نور هر چراغ، رنگ خانه‌ی کناری عوض می‌شود. «زرد» را بزن. کدام چراغ خاموش شد؟</p>
      <div className="graphics-mixer">
        <div className="graphics-lights">
          <figure><div className="pw-subpixel-lens" dir="ltr">
            {values.map((v, i) => <div key={channels[i]} className="graphics-lamp">
              <span className="pw-subpixel-bar" style={{backgroundColor: 'rgb(' + channels.map((_, j) => i === j ? v : 0).join(',') + ')'}} />
              <small>{channels[i]}</small>
            </div>)}
          </div><figcaption>سه چراغ از نزدیک</figcaption></figure>
          <figure><div className="pw-rgb-swatch" style={{backgroundColor: hex}}>
            <span>{selected?.name === 'خاموش' ? 'سیاه' : selected?.name || 'رنگ دلخواه'}</span>
          </div><figcaption>رنگی که می‌بینی</figcaption></figure>
        </div>
        <div className="graphics-sliders">
          {channels.map((label, i) => (
            <label key={label} className="graphics-channel">
              <span><i aria-hidden="true" />{label}</span>
              <input className="pw-range" type="range" min="0" max="255" value={values[i]} aria-label={'شدت نور ' + label}
                onChange={e => setValues(values.map((v,j) => i === j ? Number(e.target.value) : v))} />
              <output>{fa(values[i])}</output>
            </label>
          ))}
          <div className="pw-rgb-presets">
            {presets.map(preset => <button key={preset.name} type="button" className="pw-ghost-btn" aria-pressed={selected === preset} onClick={() => setValues(preset.values)}>{preset.name}</button>)}
          </div>
        </div>
      </div>
      <details className="graphics-code"><summary>صفر و یکِ این رنگ را ببین</summary>
        <p>در این بازی شدت هر نور را با هشت رقم صفر و یک می‌نویسیم. صفر یعنی چراغ خاموش است. ۲۵۵ یعنی چراغ تا آخر روشن است.</p>
        <div className="graphics-bits">
          {values.map((v, i) => <div key={channels[i]}>
            <strong>{channels[i]} · {fa(v)}</strong>
            <code dir="ltr">{v.toString(2).padStart(8, '0')}</code>
          </div>)}
        </div>
        <p className="graphics-hex">کد کوتاه همین رنگ <code dir="ltr">{hex}</code></p>
      </details>
    </div>
  );
}

function FrameRateTracks() {
  const panel = useRef(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="pw-lab-body" ref={panel}>
      <p className="pw-lab-intro">هر سه توپ هم‌زمان به انتهای راه می‌رسند. توپ اول را در هر ثانیه فقط ده بار می‌بینی. چشم از آن بردار و توپ آخر را دنبال کن. کدام حرکت تکه‌تکه به نظر می‌رسد؟</p>
      <div className="graphics-tracks" style={{'--track-play': playing && visible ? 'running' : 'paused'}}>
        {[10,30,60].map(fps => <div key={fps} className="graphics-track" style={{'--track-steps': fps * 4}}>
          <strong>{fa(fps)} تصویر در ثانیه</strong>
          <div className="graphics-rail" dir="ltr" aria-hidden="true"><div><i /></div></div>
        </div>)}
      </div>
      <button className="pw-ghost-btn graphics-run" type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)}>
        {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? 'مکث' : 'حرکت توپ‌ها'}
      </button>
    </div>
  );
}

export default function GpuPixelCanvasLab() {
  const [tab, setTab] = useState('race');
  const group = useId();
  function navigateTabs(event) {
    const index = tabs.findIndex(item => item.id === tab);
    const next = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const item = tabs[(next + tabs.length) % tabs.length];
    document.getElementById(group + '-' + item.id).focus();
    setTab(item.id);
  }
  const [values, setValues] = useState([235, 175, 55]);
  return (
    <div className="pw-lab learning-lab graphics-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker"><MonitorPlay size={15} aria-hidden="true" />کارگاه تصویر</span>
          <h4 className="pw-lab-title">{tabs.find(t => t.id === tab).title}</h4>
        </div>
        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش تصویر" onKeyDown={navigateTabs}>
          {tabs.map(({id,label,Icon}) => <button key={id} type="button" role="tab" id={group + '-' + id} aria-controls={group + '-panel-' + id} tabIndex={tab === id ? 0 : -1} aria-selected={tab === id}
            className={'pw-seg-tab' + (tab === id ? ' is-active' : '')} onClick={() => setTab(id)}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>)}
        </div>
      </div>
      <div hidden={tab !== 'race'} id={group + '-panel-race'} role="tabpanel" aria-labelledby={group + '-race'}>
        <PixelRace active={tab === 'race'} />
      </div>
      <div hidden={tab !== 'rgb'} id={group + '-panel-rgb'} role="tabpanel" aria-labelledby={group + '-rgb'}>
        <ColorMixer values={values} setValues={setValues} />
      </div>
      <div hidden={tab !== 'fps'} id={group + '-panel-fps'} role="tabpanel" aria-labelledby={group + '-fps'}>
        <FrameRateTracks />
      </div>
    </div>
  );
}
