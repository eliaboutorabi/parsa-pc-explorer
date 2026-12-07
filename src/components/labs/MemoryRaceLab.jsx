import { PencilGame } from '../story/WorkshopGames';
import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  Zap,
  PowerOff,
  Power,
  Play,
  RotateCcw,
  Monitor,
  Blocks,
  Gamepad2,
  Globe,
  Box,
  Headphones,
  MemoryStick,
  ArrowLeftRight,
} from 'lucide-react';
import './memoryDesk.css';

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
  { id: 'win', name: 'ویندوز', gb: 4, color: '#79aef2', icon: Monitor },
  { id: 'mc', name: 'ماینکرفت', gb: 6, color: '#76b49a', icon: Blocks },
  { id: 'fn', name: 'فورتنایت', gb: 9, color: '#ac96e2', icon: Gamepad2 },
  { id: 'chrome', name: 'مرورگر', gb: 5, color: '#dcb475', icon: Globe },
  { id: 'blender', name: 'بلندر', gb: 7, color: '#e29576', icon: Box },
  { id: 'discord', name: 'دیسکورد', gb: 2, color: '#75bbc9', icon: Headphones },
];

const RAM_GB = 32;
const fa = (number) => number.toLocaleString('fa-IR');

export default function MemoryRaceLab() {
  const [tab, setTab] = useState('desk');
  const [openAppIds, setOpenAppIds] = useState(['win', 'mc']);
  const powerOn = openAppIds.includes('win');
  const [racing, setRacing] = useState(false);
  const [racePct, setRacePct] = useState({ l1: 0, ram: 0, ssd: 0, hdd: 0 });

  const openApps = APPS.filter((app) => openAppIds.includes(app.id));
  const workingSet = openApps.flatMap((app) => Array(app.gb).fill(app));
  const usedGb = Math.min(RAM_GB, workingSet.length);
  const pagingGb = workingSet.length - usedGb;

  function toggleApp(appId) {
    if (appId === 'win') return;
    setOpenAppIds((ids) => {
      if (!ids.includes('win')) return ids;
      return ids.includes(appId) ? ids.filter((id) => id !== appId) : [...ids, appId];
    });
  }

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
    <div className="pw-lab memory-lab">
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <HardDrive size={14} aria-hidden="true" />
            آزمایش حافظه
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
            <span>میز کار و قطع برق</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'race'}
            className={`pw-seg-tab ${tab === 'race' ? 'is-active' : ''}`}
            onClick={() => setTab('race')}
          >
            <Play size={14} aria-hidden="true" />
            <span>مسابقهٔ حافظه‌ها</span>
          </button>
        </div>
      </div>

      {tab === 'desk' ? (
        <div className="pw-lab-body">
          <div className="memory-desk-actions">
            <p>یک برنامه را باز کن و ببین چند خانه از رم را می‌گیرد. دوباره روی آن بزن تا بسته شود.</p>
            <button type="button" className={powerOn ? 'pw-danger-btn' : 'pw-primary-btn'}
              onClick={() => setOpenAppIds(powerOn ? [] : ['win'])}>
              {powerOn ? <PowerOff size={16} /> : <Power size={16} />}
              {powerOn ? 'برق را قطع کن' : 'کامپیوتر را روشن کن'}
            </button>
          </div>
          <div className="memory-apps">
            {APPS.map(({ id, name, gb, color, icon: Icon }) => {
              const isOpen = openAppIds.includes(id);
              const isSystem = id === 'win';
              return (
                <button key={id} type="button" className="memory-app"
                  aria-pressed={isOpen} disabled={!powerOn || isSystem}
                  data-system={isSystem} style={{ '--app-color': color }}
                  onClick={() => toggleApp(id)}>
                  <span className="memory-app-icon"><Icon size={18} aria-hidden="true" /></span>
                  <span className="memory-app-copy"><strong>{name}</strong><small>{fa(gb)} گیگابایت</small></span>
                  <span className="memory-app-state">{!powerOn ? 'خاموش' : isSystem ? 'سیستم‌عامل' : isOpen ? 'باز است' : 'باز کن'}</span>
                </button>
              );
            })}
          </div>
          <div className="pw-mem-split">
            <div className="memory-bay">
              <div className="memory-bay-heading"><MemoryStick aria-hidden="true" size={20} /><h5>رم · میز کار</h5></div>
              <strong className="memory-capacity">{fa(usedGb)} از {fa(RAM_GB)} گیگابایت</strong>
              <div className="memory-cells" role="img" aria-label={`${fa(usedGb)} خانه پر از ۳۲ خانه`}>
                {Array.from({ length: RAM_GB }, (_, i) => (
                  <span key={i} style={{ backgroundColor: workingSet[i]?.color }}
                    title={workingSet[i]?.name || 'خالی'} />
                ))}
              </div>
              <p>{!powerOn
                ? 'با قطع برق، رم خالی شد. اگر کارت را ذخیره نکرده باشی، از دست می‌رود.'
                : 'هر خانه یک گیگابایت است. رنگ هر برنامه را روی میز پیدا کن. ویندوز تا وقتی کامپیوتر روشن است روی میز می‌ماند.'}</p>
            </div>
            <div className="memory-bay">
              <div className="memory-bay-heading"><HardDrive aria-hidden="true" size={20} /><h5>اس‌اس‌دی · جای نگهداری</h5></div>
              <strong className="memory-capacity">۶ برنامهٔ ذخیره‌شده</strong>
              <div className="memory-files">
                {APPS.map(({ id, name, color, icon: Icon }) => (
                  <span key={id}><Icon size={15} aria-hidden="true" style={{ color }} />{name}</span>
                ))}
              </div>
              {pagingGb > 0 && (
                <div className="memory-paging">
                  <span style={{ backgroundColor: workingSet[RAM_GB].color }} aria-hidden="true" />
                  <strong>{fa(pagingGb)} گیگابایت</strong> فضای موقت برای کمک به رم
                </div>
              )}
              <p>{powerOn
                ? 'نسخهٔ ذخیره‌شدهٔ برنامه اینجا می‌ماند. وقتی آن را باز می‌کنی، رم جای کار به آن می‌دهد.'
                : 'برق قطع است، اما هر شش برنامه هنوز اینجا هستند. دوباره روشن کن و یک برنامه را باز کن.'}</p>
            </div>
          </div>
          <div className="memory-status" role="status" data-paging={pagingGb > 0}>
            <ArrowLeftRight size={17} aria-hidden="true" />
            <span>{pagingGb > 0
              ? `برنامه‌ها با هم ${fa(workingSet.length)} گیگابایت جا می‌خواهند. رم پر شد! در این بازی ${fa(pagingGb)} گیگابایت روی اس‌اس‌دی جا می‌گیرد. رسیدن به آن کندتر است.`
              : powerOn ? `${fa(RAM_GB - usedGb)} گیگابایت جا روی رم مانده است. همهٔ برنامه‌ها را باز کن تا ببینی وقتی جا کم می‌آید چه می‌شود.`
              : 'رم خالی است. برای ادامه، کامپیوتر را روشن کن.'}</span>
          </div>
        </div>
      ) : (
        <div className="pw-lab-body">
          <p className="pw-lab-intro">فرض کن یک مداد روی میزت هست و مداد دیگری در کشوی اتاق کناری. هر دو کار یکسانی می‌کنند، اما به اولی زودتر می‌رسی. در مسابقه، همه منتظر یک خبرند. دکمه را بزن و ببین خبر از کدام حافظه زودتر می‌رسد. زمان‌ها نمونه‌اند. فاصلهٔ بین آن‌ها را برای دیدن مسابقه کوتاه کرده‌ایم.</p>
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
