import { PencilGame } from '../story/WorkshopGames';
import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  Zap,
  PowerOff,
  Power,
  Play,
  RotateCcw,
  Plus,
  X,
} from 'lucide-react';

const STORAGE_TIERS = [
  {
    id: 'l1',
    name: 'کشِ داخلِ پردازنده (CPU L1 Cache)',
    latency: '۱ نانوثانیه',
    humanScale: 'مثلِ چیزی که همین الان در مشتِ دستت گرفته‌ای (۱ ثانیه)',
    durationMs: 180,
    color: '#67b177',
  },
  {
    id: 'ram',
    name: 'حافظهٔ رمِ پارسا (Crucial 32GB DDR4)',
    latency: '۶۰ نانوثانیه',
    humanScale: 'مثلِ برداشتنِ کتاب از روی میزِ جلوی دستت (۱ دقیقه)',
    durationMs: 650,
    color: '#d4a359',
  },
  {
    id: 'ssd',
    name: 'اس‌اس‌دیِ پارسا (Exascend 256GB SSD)',
    latency: '۵۰٬۰۰۰ نانوثانیه',
    humanScale: 'مثلِ رفتن به کمدِ کتابخانهٔ اتاقِ بغلی (۱۴ ساعت)',
    durationMs: 2200,
    color: '#5c9ad2',
  },
  {
    id: 'hdd',
    name: 'هاردِ مکانیکیِ قدیمی با دیسکِ چرخان (HDD)',
    latency: '۸٬۰۰۰٬۰۰۰ نانوثانیه',
    humanScale: 'مثلِ سفر کردن به شهرِ دیگر و برگشتن! (۳ ماه)',
    durationMs: 4800,
    color: '#d5725f',
  },
];

const APPS = [
  { id: 'win', name: 'ویندوز ۱۱ (سیستم‌عامل)', gb: 4, color: '#5c9ad2' },
  { id: 'mc', name: 'ماینکرفت + شیدر', gb: 6, color: '#67b177' },
  { id: 'fn', name: 'فورتنایت (دنیای سه‌بعدی)', gb: 9, color: '#a78bfa' },
  { id: 'chrome', name: 'مرورگر کروم (۲۰ تب)', gb: 5, color: '#d4a359' },
  { id: 'blender', name: 'بلندر (مدل‌سازی سه‌بعدی)', gb: 7, color: '#e07a5f' },
  { id: 'discord', name: 'دیسکورد و موسیقی', gb: 2, color: '#64b5f6' },
];

export default function MemoryRaceLab() {
  const [tab, setTab] = useState('desk'); // 'desk' | 'race'
  const [openAppIds, setOpenAppIds] = useState(['win', 'mc']);
  const [powerOn, setPowerOn] = useState(true);

  // Race state
  const [racing, setRacing] = useState(false);
  const [racePct, setRacePct] = useState({ l1: 0, ram: 0, ssd: 0, hdd: 0 });

  const openApps = APPS.filter((a) => openAppIds.includes(a.id));
  const usedGb = powerOn ? openApps.reduce((sum, a) => sum + a.gb, 0) : 0;
  const maxGb = 32;
  const fillPct = Math.min(100, Math.round((usedGb / maxGb) * 100));

  const toggleApp = (appId) => {
    if (!powerOn) return;
    setOpenAppIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  const cutPower = () => {
    setPowerOn(false);
    setOpenAppIds([]);
  };

  const restorePower = () => {
    setPowerOn(true);
    setOpenAppIds(['win']);
  };

  useEffect(() => {
    if (!racing) return;
    const start = performance.now();
    let raf = 0;
    const step = (now) => {
      const elapsed = now - start;
      const next = {};
      let allDone = true;
      STORAGE_TIERS.forEach((t) => {
        const p = Math.min(100, (elapsed / t.durationMs) * 100);
        next[t.id] = p;
        if (p < 100) allDone = false;
      });
      setRacePct(next);
      if (allDone) {
        setRacing(false);
      } else {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [racing]);

  const startRace = () => {
    setRacePct({ l1: 0, ram: 0, ssd: 0, hdd: 0 });
    setRacing(true);
  };

  return (
    <div className="pw-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <HardDrive size={14} aria-hidden="true" />
            آزمایشگاهِ دو حافظه: رم (RAM) در برابرِ اس‌اس‌دی (SSD)
          </span>
          <h4 className="pw-lab-title">وقتی برق می‌رود، چه چیزی در حافظه می‌ماند؟</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'desk'}
            className={`pw-seg-tab ${tab === 'desk' ? 'is-active' : ''}`}
            onClick={() => setTab('desk')}
          >
            <Zap size={14} aria-hidden="true" />
            <span>۱. میزِ کارِ ۳۲ گیگ و قطعِ برق</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'race'}
            className={`pw-seg-tab ${tab === 'race' ? 'is-active' : ''}`}
            onClick={() => setTab('race')}
          >
            <Play size={14} aria-hidden="true" />
            <span>۲. مسابقهٔ سرعتِ حافظه‌ها</span>
          </button>
        </div>
      </div>

      {tab === 'desk' ? (
        <div className="pw-lab-body">
          <div className="pw-mem-controls">
            <div className="pw-mem-apps">
              {APPS.map((app) => {
                const isOpen = powerOn && openAppIds.includes(app.id);
                return (
                  <button
                    key={app.id}
                    type="button"
                    disabled={!powerOn}
                    className={`pw-app-chip ${isOpen ? 'is-open' : ''}`}
                    style={{ '--app-color': app.color }}
                    onClick={() => toggleApp(app.id)}
                  >
                    {isOpen ? <X size={13} /> : <Plus size={13} />}
                    <span>{app.name}</span>
                    <small dir="ltr">{app.gb} GB</small>
                  </button>
                );
              })}
            </div>

            {powerOn ? (
              <button
                type="button"
                className="pw-danger-btn"
                onClick={cutPower}
              >
                <PowerOff size={15} aria-hidden="true" />
                <span>قطعِ ناگهانیِ برق!</span>
              </button>
            ) : (
              <button
                type="button"
                className="pw-primary-btn"
                onClick={restorePower}
              >
                <Power size={15} aria-hidden="true" />
                <span>روشن کردنِ دوبارهٔ کامپیوتر</span>
              </button>
            )}
          </div>

          <div className="pw-mem-split">
            {/* RAM Desk */}
            <div className={`pw-mem-bay ${!powerOn ? 'is-blackout' : ''}`}>
              <div className="pw-mem-bay-hdr">
                <strong>میزِ کارِ موقت — RAM (Crucial 32GB DDR4)</strong>
                <span className="pw-tabular" dir="ltr">
                  {usedGb} / {maxGb} GB ({fillPct}%)
                </span>
              </div>

              <div className="pw-ram-bar">
                {powerOn &&
                  openApps.map((app) => (
                    <div
                      key={app.id}
                      className="pw-ram-segment"
                      style={{
                        width: `${Math.min(100, (app.gb / maxGb) * 100)}%`,
                        backgroundColor: app.color,
                      }}
                      title={`${app.name}: ${app.gb} GB`}
                    >
                      <span>{app.gb}G</span>
                    </div>
                  ))}
              </div>

              {!powerOn ? (
                <div className="pw-blackout-msg">
                  برق قطع شد! تمامِ اطلاعاتِ روی رم در کمتر از یک ثانیه پریدند (چون رم «فرّار / Volatile» است و فقط با برق زنده می‌ماند).
                </div>
              ) : usedGb > 28 ? (
                <div className="pw-ram-warn">
                  میزِ کارِ ۳۲ گیگابایتی تقریباً پر شد! اگر برنامهٔ بیشتری باز کنی، کامپیوتر مجبور می‌شود به SSD کندتر پناه ببرد!
                </div>
              ) : (
                <p className="pw-mem-desc">
                  برنامه‌هایی که همین الان باز کرده‌ای از روی SSD کپی شده‌اند و روی این ۲ ماژولِ رم نشسته‌اند تا پردازنده در ۶۰ نانوثانیه به آن‌ها برسد.
                </p>
              )}
            </div>

            {/* SSD Permanent Vault */}
            <div className="pw-mem-bay is-vault">
              <div className="pw-mem-bay-hdr">
                <strong>گاوصندوقِ دائمی — SSD (Exascend 256GB)</strong>
                <span className="pw-vault-badge">
                  {powerOn ? 'در حالِ کار' : 'برق قطع است · فایل‌ها ۱۰۰٪ سالم‌اند!'}
                </span>
              </div>
              <div className="pw-vault-grid">
                {APPS.map((app) => (
                  <div key={app.id} className="pw-vault-file">
                    <span
                      className="pw-vault-dot"
                      style={{ backgroundColor: app.color }}
                    />
                    <span>{app.name}</span>
                  </div>
                ))}
              </div>
              <p className="pw-mem-desc">
                سلول‌های فلشِ داخلِ SSD الکترون‌ها را داخلِ قفس‌های میکروسکوپی حبس می‌کنند؛ پس حتی اگر کابلِ برق را از دیوار بکشی، بازی‌ها و ویندوزت سرِ جایشان می‌مانند!
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">فرض کن یک مداد روی میزت هست و مداد دیگری در کشوی اتاق کناری. هر دو کار یکسانی می‌کنند، اما به اولی زودتر می‌رسی. در مسابقه، همه منتظر یک خبرند. دکمه را بزن و ببین خبر از کدام حافظه زودتر می‌رسد.</p>
          <PencilGame />
          <div className="pw-race-top">
            <button
              type="button"
              className="pw-primary-btn"
              onClick={startRace}
              disabled={racing}
            >
              {racing ? <RotateCcw size={15} /> : <Play size={15} />}
              <span>{racing ? 'در حالِ مسابقه...' : 'شروعِ مسابقهٔ سرعت!'}</span>
            </button>
          </div>

          <div className="pw-race-tracks">
            {STORAGE_TIERS.map((tier) => {
              const p = racePct[tier.id] || 0;
              return (
                <div key={tier.id} className="pw-race-row">
                  <div className="pw-race-meta">
                    <strong>{tier.name}</strong>
                    <span className="pw-race-lat">{tier.latency}</span>
                  </div>
                  <div className="pw-race-bar-track">
                    <div
                      className="pw-race-bar-fill"
                      style={{
                        width: `${p}%`,
                        backgroundColor: tier.color,
                      }}
                    />
                  </div>
                  <div className="pw-race-scale">{tier.humanScale}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
