import React, { useEffect, useState } from 'react';
import { MonitorPlay, Palette, Gauge, Play } from 'lucide-react';
import PixelRace from './PixelRace';
import { useGraphicsCheckpoint } from './useGraphicsCheckpoint';
import FrameRateTracks from './FrameRateTracks';
import './learningLabs.css';
import './graphicsLab.css';

const fa = (number) => number.toLocaleString('fa');
const percent = new Intl.NumberFormat('fa-IR', { style: 'percent', maximumFractionDigits: 1 });
const tabs = [
  {
    id: 'rgb', label: 'ترکیب سه نور', Icon: Palette,
    title: 'با سه چراغ چه رنگی می‌سازی؟', searchTitle: 'ترکیب سه نور (RGB)',
    terms: 'ترکیب رنگ پیکسل قرمز سبز آبی چراغ آر جی بی رنگی color colour mixer subpixel red green blue',
  },
  {
    id: 'race', label: 'مسابقه‌ی نقاشی', Icon: Play,
    title: 'کدام نقاش زودتر تصویر را رنگ می‌کند؟', searchTitle: 'مسابقه‌ی نقاشی پیکسل‌ها',
    terms: 'مسابقه پیکسلی نقاش‌ها نقاشان موازی همزمان هم‌زمان pixel race painting parallel cpu gpu',
  },
  {
    id: 'fps', label: 'حرکت توپ', Icon: Gauge,
    title: 'چرا حرکت یک توپ نرم‌تر دیده می‌شود؟', searchTitle: 'حرکت توپ و فریم در ثانیه (FPS)',
    terms: 'توپ‌ها حرکت نرم تصویر در ثانیه نرخ فریم بر ثانیه اف پی اس frame rate frames per second',
  },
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
  const litChannels = channels.filter((_, i) => values[i] > 0);
  const colorName = !litChannels.length ? 'سیاه' : selected?.name || (litChannels.length === 1 ? litChannels[0] : 'رنگ دلخواه');
  return (
    <div className="pw-lab-body">
      <p className="pw-lab-intro">«زرد» را بزن و سه چراغ را ببین. کدام چراغ روی صفر درصد است؟ حدس بزن اگر نور سبز را کم کنی، زرد به کدام رنگ نزدیک می‌شود. حالا امتحان کن.</p>
      <div className="graphics-mixer">
        <div className="graphics-lights">
          <figure><div className="pw-subpixel-lens" dir="ltr">
            {values.map((v, i) => <div key={channels[i]} className="graphics-lamp">
              <span className="pw-subpixel-bar" style={{backgroundColor: 'rgb(' + channels.map((_, j) => i === j ? v : 0).join(',') + ')'}} />
              <small>{channels[i]}</small>
            </div>)}
          </div><figcaption>سه چراغ از نزدیک</figcaption></figure>
          <figure><div className="pw-rgb-swatch" style={{backgroundColor: hex}}>
            <span>{colorName}</span>
          </div><figcaption>رنگی که می‌بینی</figcaption></figure>
        </div>
        <div className="graphics-sliders">
          {channels.map((label, i) => (
            <label key={label} className="graphics-channel">
              <span><i aria-hidden="true" />{label}</span>
              <input className="pw-range" type="range" min="0" max="255" value={values[i]} aria-label={'شدت نور ' + label}
                aria-valuetext={percent.format(values[i] / 255) + '، کد ' + fa(values[i]) + ' از ۲۵۵'}
                onChange={e => setValues(values.map((v,j) => i === j ? Number(e.target.value) : v))} />
              <output>{percent.format(values[i] / 255)}</output>
            </label>
          ))}
          <div className="pw-rgb-presets">
            {presets.map(preset => <button key={preset.name} type="button" className="pw-ghost-btn" aria-pressed={selected === preset} onClick={() => setValues(preset.values)}>{preset.name}</button>)}
          </div>
        </div>
      </div>
      <details className="graphics-code"><summary>صفر و یکِ این رنگ را ببین</summary>
        <p>درصدِ کنار هر لغزنده نشان می‌دهد چقدر بالا رفته است. کامپیوتر همین تنظیم را با یک عدد از ۰ تا ۲۵۵ می‌نویسد. عدد ۰ یعنی خاموش و ۲۵۵ یعنی بالاترین تنظیم. زیر هر عدد، کد هشت‌رقمی‌اش را ببین.</p>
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

function addressTarget() {
  const url = new URL(window.location.href);
  return window.history.state?.bookReturnTo || url.hash.slice(1) || url.searchParams.get('section') || url.searchParams.get('focus');
}

function linkedTab(target) {
  if (target === 'graphics-workshop' || target === 'part-7') return 'rgb';
  return tabs.find(item => 'graphics-' + item.id === target)?.id;
}

export default function GpuPixelCanvasLab() {
  const [tab, setTab] = useState(() => linkedTab(addressTarget()) || 'rgb');
  useEffect(() => {
    function followLink() {
      const target = addressTarget();
      const next = linkedTab(target);
      if (!next) return;
      setTab(next);
      if (target === 'graphics-' + next) {
        const button = document.getElementById(target);
        if (button?.getClientRects().length) button.focus({ preventScroll: true });
      }
    }
    followLink();
    window.addEventListener('hashchange', followLink);
    window.addEventListener('popstate', followLink);
    return () => {
      window.removeEventListener('hashchange', followLink);
      window.removeEventListener('popstate', followLink);
    };
  }, []);

  function chooseTab(id) {
    setTab(id);
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = 'graphics-' + id;
    if (url.href === window.location.href) return;
    if (!linkedTab(addressTarget())) {
      // The workshop may have been reached by scrolling through the full book.
      window.history.replaceState({ ...window.history.state, bookReturnTo: 'graphics-' + tab }, '');
    }
    window.history.pushState(null, '', url);
  }
  function navigateTabs(event) {
    const index = tabs.findIndex(item => item.id === tab);
    const next = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const item = tabs[(next + tabs.length) % tabs.length];
    document.getElementById('graphics-' + item.id).focus();
    chooseTab(item.id);
  }
  const [values, setValues] = useGraphicsCheckpoint('rgb', [235, 175, 55], stored =>
    Array.isArray(stored) && stored.length === 3 && stored.every(v => Number.isInteger(v) && v >= 0 && v <= 255)
  );
  return (
    <div className="pw-lab learning-lab graphics-lab" id="graphics-workshop" data-book-title="کارگاه تصویر"
      onFocus={event => { if (event.target === event.currentTarget) setTab('rgb'); }}>
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker"><MonitorPlay size={15} aria-hidden="true" />کارگاه تصویر</span>
          <h4 className="pw-lab-title">{tabs.find(t => t.id === tab).title}</h4>
        </div>
        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش تصویر" onKeyDown={navigateTabs}>
          {tabs.map(({id,label,searchTitle,terms,Icon}) => <button key={id} type="button" role="tab" id={'graphics-' + id} data-book-title={searchTitle} data-book-terms={terms}
            aria-controls={'graphics-panel-' + id} tabIndex={tab === id ? 0 : -1} aria-selected={tab === id}
            className={'pw-seg-tab' + (tab === id ? ' is-active' : '')}
            onFocus={() => { if (linkedTab(addressTarget()) === id) setTab(id); }}
            onClick={() => chooseTab(id)}>
            <Icon size={15} aria-hidden="true" />{label}
          </button>)}
        </div>
      </div>
      <div hidden={tab !== 'race'} id="graphics-panel-race" role="tabpanel" aria-labelledby="graphics-race">
        <PixelRace active={tab === 'race'} />
      </div>
      <div hidden={tab !== 'rgb'} id="graphics-panel-rgb" role="tabpanel" aria-labelledby="graphics-rgb">
        <ColorMixer values={values} setValues={setValues} />
      </div>
      <div hidden={tab !== 'fps'} id="graphics-panel-fps" role="tabpanel" aria-labelledby="graphics-fps">
        <FrameRateTracks active={tab === 'fps'} />
      </div>
    </div>
  );
}
