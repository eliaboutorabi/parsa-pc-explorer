import React, { useEffect, useRef, useState } from 'react';
import { StoryGame, fa } from './StoryGame';

export function LampGame({ two = false }) {
  const [switches, setSwitches] = useState([false, false]);
  const lit = switches[0] && (!two || switches[1]);
  return (
    <StoryGame
      name={two ? 'two-switches' : 'bit-lamp'}
      title={two ? 'معمای دو کلید' : 'چراغ صفر و یک'}
      prompt={
        two
          ? 'حدس بزن چراغ با کدام کلیدها روشن می‌شود. هر دو حالت را امتحان کن.'
          : 'کلید را بزن. به چراغ و عددش نگاه کن.'
      }
    >
      <div className={'story-lamp-scene story-scene' + (lit ? ' is-lit' : '')}>
        <span className="story-lamp-wire" />
        <span className="story-bulb" aria-hidden="true" />
        <output>{lit ? '۱ · روشن' : '۰ · خاموش'}</output>
      </div>
      <div className="story-actions">
        {switches.slice(0, two ? 2 : 1).map((active, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={active}
            onClick={() => setSwitches((s) => s.map((v, k) => (k === i ? !v : v)))}
          >
            {two ? 'کلید ' + fa(i + 1) : 'کلید چراغ'} · {active ? 'روشن' : 'خاموش'}
          </button>
        ))}
      </div>
    </StoryGame>
  );
}

// Positions are percentages of the scene, so a full trip takes five seconds on any screen.
const carStops = { start: 6, wait: 24, end: 80 };

function useCarRide() {
  const ref = useRef(null);
  const trip = useRef(null);
  const [stop, setStop] = useState('start');
  const [moving, setMoving] = useState(false);

  useEffect(() => () => trip.current?.cancel(), []);

  function drive(to, delay = 0) {
    if (trip.current || stop === to) return;
    const from = carStops[stop];
    const dest = carStops[to];
    setStop(to);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animation = ref.current.animate([{ left: from + '%' }, { left: dest + '%' }], {
      duration: (5000 * Math.abs(dest - from)) / (carStops.end - carStops.start),
      delay,
      easing: 'linear',
      fill: 'backwards',
    });
    trip.current = animation;
    setMoving(true);
    animation.onfinish = () => {
      trip.current = null;
      setMoving(false);
    };
  }

  return {
    ref,
    stop,
    moving,
    drive,
    reset: () => setStop('start'),
    style: { left: carStops[stop] + '%' },
  };
}

export function BridgeGame() {
  const [down, setDown] = useState(false);
  const car = useCarRide();
  return (
    <StoryGame
      name="bridge"
      title="پل را برای ماشین باز کن"
      prompt="ماشین منتظر است. اول آن را راه بینداز، بعد ببین پیام برق با پل چه می‌کند."
    >
      <div className={'story-scene story-river' + (down ? ' is-down' : '')} aria-hidden="true">
        <i className="bank left" />
        <i className="bank right" />
        <i className="bridge-leaf" />
        <span className="story-car" ref={car.ref} style={car.style}>
          🚙
        </span>
      </div>
      <div className="story-actions">
        <button
          type="button"
          disabled={car.moving}
          aria-pressed={down}
          onClick={() => {
            setDown(!down);
            if (car.stop === 'wait' && !down) car.drive('end', 500);
          }}
        >
          {down ? 'بالا بردن پل' : 'فرستادن پیام؛ پایین آوردن پل'}
        </button>
        <button
          type="button"
          disabled={car.moving || (car.stop === 'wait' && !down)}
          onClick={() =>
            car.stop === 'end' ? car.reset() : car.drive(down ? 'end' : 'wait', down ? 500 : 0)
          }
        >
          {car.moving ? 'در راه…' : car.stop === 'end' ? 'ماشین بعدی' : 'حرکت ماشین'}
        </button>
      </div>
      <output>
        {car.moving
          ? car.stop === 'wait'
            ? 'ماشین آرام به کنار آب می‌رسد.'
            : 'ماشین دارد از پل می‌گذرد.'
          : car.stop === 'end'
            ? 'ماشین گذشت! وقتی پل پایین است، راه باز می‌شود.'
            : car.stop === 'wait'
              ? 'ماشین کنار آب ایستاد. پل را پایین بیاور.'
              : down
                ? 'پل پایین است و راه عبور باز است.'
                : 'پل بالا است و راه عبور بسته است.'}
      </output>
    </StoryGame>
  );
}

export function MessageGame() {
  const [sent, setSent] = useState(false);
  const [delivered, setDelivered] = useState([false, false]);
  const [message, setMessage] = useState('اول دو پیام را بفرست.');
  const destinations = ['نشانگر ماوس', 'پنجره‌ی عکس'];
  function deliver(i) {
    const next = delivered[0] ? 1 : 0;
    if (i !== next) {
      setMessage('این مقصد برای پیام دیگر است. به شکل پیام نگاه کن.');
      return;
    }
    setDelivered((prev) => prev.map((v, k) => v || k === i));
    setMessage(
      i === 0
        ? 'نشانگر تکان خورد. حالا پیام عکس را کجا می‌فرستی؟'
        : 'هر دو پیام رسیدند. عکس هم باز شد!',
    );
  }
  return (
    <StoryGame
      name="messages"
      title="دو پیام، دو مقصد"
      prompt="ماوس تکان خورده و یک عکس هم در راه است. هر پیام را به پنجره‌ی خودش برسان."
    >
      <div className="story-scene story-desktop">
        <div className="story-monitor">
          <span className={'story-cursor' + (delivered[0] ? ' moved' : '')} aria-hidden="true">
            ➤
          </span>
          {delivered[1] && (
            <img src="./illustrations/previews/parsa-and-robot-512.webp" alt="عکس پارسا در پنجره‌ی کامپیوتر" />
          )}
        </div>
        <div className="story-queue">
          {!sent
            ? 'روی میز پارسا'
            : delivered[1]
              ? '✓ هر دو رسیدند'
              : delivered[0]
                ? '✉️ باز کردن عکس'
                : '✉️ حرکت ماوس'}
        </div>
      </div>
      <div className="story-actions">
        <button
          type="button"
          onClick={() => {
            setSent(true);
            setDelivered([false, false]);
            setMessage('اول پیام حرکت ماوس رسید. مقصدش را انتخاب کن.');
          }}
        >
          {sent ? 'فرستادن دوباره' : 'فرستادن هر دو پیام'}
        </button>
        {destinations.map((d, i) => (
          <button type="button" key={d} disabled={!sent || delivered[i]} onClick={() => deliver(i)}>
            {d}
          </button>
        ))}
      </div>
      <output>{message}</output>
    </StoryGame>
  );
}

export function CoolingGame() {
  const [water, setWater] = useState([6, 6]);
  const dry = water[0] === 0;
  return (
    <StoryGame
      name="towels"
      title="کدام حوله زودتر خشک می‌شود؟"
      prompt="هر دو حوله به یک اندازه خیس‌اند. به هر دو یک نوبت باد بزن و قطره‌های باقی‌مانده را بشمار."
    >
      <div className="story-scene story-clothesline">
        {water.map((v, i) => (
          <div key={i} className="story-washing">
            <div
              className={'story-towel ' + (i ? 'spread' : 'folded')}
              style={{ '--water': v / 6 }}
            >
              <i />
            </div>
            <span>{i ? 'حوله‌ی باز' : 'حوله‌ی تاخورده'}</span>
            <b>{fa(v)} قطره</b>
          </div>
        ))}
      </div>
      <div className="story-actions">
        <button
          type="button"
          disabled={dry}
          onClick={() => setWater(([a, b]) => [Math.max(0, a - 1), Math.max(0, b - 2)])}
        >
          🌬️ یک نوبت باد
        </button>
        <button type="button" onClick={() => setWater([6, 6])}>
          دوباره خیس کن
        </button>
      </div>
      <output>
        {water[1] === 0
          ? 'حوله‌ی باز زودتر خشک شد. هوای بیشتری به سطحش رسید.'
          : water[0] === 6
            ? 'پیش از وزیدن باد، هر دو شش قطره دارند.'
            : 'روی طناب، سطح بیشتری از حوله‌ی باز با هوا تماس دارد.'}
      </output>
    </StoryGame>
  );
}

export function BatteryCar() {
  const [cells, setCells] = useState([false, false]);
  const car = useCarRide();
  const arrived = car.stop === 'end' && !car.moving;
  const [tried, setTried] = useState(false);
  const ready = cells.every(Boolean);
  return (
    <StoryGame
      name="batteries"
      title="ماشین کوچک پارسا"
      prompt="این ماشین دو باتری می‌خواهد. باتری‌ها را یکی‌یکی جا بزن و هر بار موتور را امتحان کن."
    >
      <div className="story-scene story-road" aria-hidden="true">
        <span className="story-car" ref={car.ref} style={car.style}>
          🚗
        </span>
        <span className="story-flag">🏁</span>
      </div>
      <div className="story-actions">
        {cells.map((v, i) => (
          <button
            type="button"
            key={i}
            disabled={car.moving}
            aria-pressed={v}
            onClick={() => {
              setCells((prev) => prev.map((a, k) => (i === k ? !a : a)));
              car.reset();
              setTried(false);
            }}
          >
            {v ? '🔋' : '▢'} باتری {fa(i + 1)}
          </button>
        ))}
        <button
          type="button"
          disabled={car.moving}
          onClick={() => {
            if (arrived) {
              car.reset();
              setTried(false);
            } else {
              setTried(true);
              if (ready) car.drive('end');
            }
          }}
        >
          {car.moving ? 'در راه…' : arrived ? 'برگشت به شروع' : 'روشن کردن موتور'}
        </button>
      </div>
      <output>
        {car.moving
          ? 'ماشین آرام به طرف پرچم می‌رود.'
          : arrived
            ? 'ماشین به پرچم رسید. دو باتری با هم برق موتور را رساندند.'
            : tried
              ? 'موتور راه نیفتاد. هر دو جای باتری باید پر باشند.'
              : fa(cells.filter(Boolean).length) + ' باتری در ماشین است.'}
      </output>
    </StoryGame>
  );
}

export function PencilGame() {
  const [place, setPlace] = useState('desk');
  const [step, setStep] = useState(0);
  const far = place === 'drawer',
    last = far ? 4 : 2;
  const route = far ? [6, 27, 62, 90, 6] : [6, 28, 6];
  const words = far
    ? [
        'از پشت میز شروع کن.',
        'از میز بلند شدی.',
        'به اتاق کناری رسیدی.',
        'کشو را باز کردی و مداد را برداشتی.',
        'مداد در چهار قدم به میز رسید.',
      ]
    : ['از پشت میز شروع کن.', 'دستت به مداد روی میز رسید.', 'مداد در دو قدم آماده‌ی نوشتن است.'];
  function choose(v) {
    setPlace(v);
    setStep(0);
  }
  return (
    <StoryGame
      name="pencil"
      title="مدادت کجا مانده؟"
      prompt="یک مداد انتخاب کن و قدم به قدم آن را به دفتر برسان. بعد مسیر مداد دیگر را هم بشمار."
    >
      <div className="story-scene story-pencil" aria-hidden="true">
        <span className="desk-prop">📖</span>
        <span className="drawer-prop">🗄️</span>
        {step < last - 1 && (
          <span className="waiting-pencil" style={{ left: far ? '90%' : '28%' }}>
            ✏️
          </span>
        )}
        <span className="moving-hand" style={{ left: route[step] + '%' }}>
          {step >= last - 1 ? '✏️' : '🖐️'}
        </span>
      </div>
      <div className="story-actions">
        <button type="button" aria-pressed={!far} onClick={() => choose('desk')}>
          مداد روی میز
        </button>
        <button type="button" aria-pressed={far} onClick={() => choose('drawer')}>
          مداد توی کشو
        </button>
        <button type="button" disabled={step === last} onClick={() => setStep((v) => v + 1)}>
          قدم بعدی
        </button>
      </div>
      <output>
        قدم {fa(step)} · {words[step]}
      </output>
    </StoryGame>
  );
}
