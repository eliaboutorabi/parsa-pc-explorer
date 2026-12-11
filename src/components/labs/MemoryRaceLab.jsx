import StorageRace from './StorageRace';
import React, { useEffect, useRef, useState } from 'react';
import {
  HardDrive,
  Zap,
  PowerOff,
  Power,
  Play,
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

const APPS = [
  { id: 'win', name: 'ویندوز', gb: 4, color: '#79aef2', icon: Monitor },
  { id: 'mc', name: 'ماینکرفت', gb: 6, color: '#76b49a', icon: Blocks },
  { id: 'fn', name: 'فورتنایت', gb: 9, color: '#ac96e2', icon: Gamepad2 },
  { id: 'chrome', name: 'مرورگر', gb: 6, color: '#dcb475', icon: Globe },
  { id: 'blender', name: 'بلندر', gb: 7, color: '#e29576', icon: Box },
  { id: 'discord', name: 'دیسکورد', gb: 2, color: '#75bbc9', icon: Headphones },
];

const RAM_GB = 32;
const fa = (number) => number.toLocaleString('fa-IR');

function arrangeDesk(openAppIds, previousCells = Array(RAM_GB).fill(null)) {
  const openApps = openAppIds.map(id => APPS.find(app => app.id === id));
  const requestedGb = openApps.reduce((sum, app) => sum + app.gb, 0);
  const pagingGb = Math.max(0, requestedGb - RAM_GB);
  // Windows stays resident. Apps are ordered from least to most recently used.
  let toPage = pagingGb;
  const allocations = openApps.map(app => {
    const onDisk = app.id === 'win' ? 0 : Math.min(app.gb, toPage);
    toPage -= onDisk;
    return { app, onDisk, inRam: app.gb - onDisk };
  });
  const needed = new Map(allocations.map(({ app, inRam }) => [app, inRam]));
  const retained = previousCells.map(app => {
    const count = needed.get(app);
    if (!count) return null;
    needed.set(app, count - 1);
    return app;
  });
  const incoming = Array.from(needed).flatMap(([app, count]) => Array(count).fill(app));
  let next = 0;
  const cells = retained.map(app => app ?? incoming[next++] ?? null);
  return { openAppIds, allocations, requestedGb, pagingGb, cells };
}

const deskTab = 'memory-desk';
const raceTab = 'storage-race';

function linkedMemoryTab() {
  const params = new URLSearchParams(window.location.search);
  const returnTo = window.history.state?.bookReturnTo;
  const target = [deskTab, raceTab].includes(returnTo)
    ? returnTo : window.location.hash.slice(1) || params.get('section') || params.get('focus');
  if (target === 'play-pencil' || target === 'storage-files') return { tab: 'race', activity: target };
  if (target === raceTab) return { tab: 'race' };
  if ([deskTab, 'memory-workshop', 'part-6'].includes(target)) return { tab: 'desk' };
  return {};
}

export default function MemoryRaceLab() {
  const [tab, setTab] = useState(() => linkedMemoryTab().tab || 'desk');
  const [desk, setDesk] = useState(() => arrangeDesk(['win', 'mc']));
  const { openAppIds, allocations, requestedGb, pagingGb, cells } = desk;
  const powerOn = openAppIds.includes('win');
  const lab = useRef(null);
  const pencil = useRef(null);
  const files = useRef(null);

  function openActivities() {
    return { 'storage-files': files.current.open, 'play-pencil': pencil.current.open };
  }

  useEffect(() => {
    function revealActivity(target) {
      setTab('race');
      if (target === 'storage-files') files.current.open = true;
      if (target === 'play-pencil') pencil.current.open = true;
    }
    function searchReveal(event) {
      window.history.replaceState({ ...window.history.state, memoryActivities: openActivities() }, '');
      revealActivity(event.detail);
    }
    function followLink() {
      const destination = linkedMemoryTab();
      const saved = window.history.state?.memoryActivities;
      if (saved) {
        files.current.open = saved['storage-files'];
        pencil.current.open = saved['play-pencil'];
      }
      if (destination.activity) revealActivity(destination.activity);
      else if (destination.tab) setTab(destination.tab);
    }
    const node = lab.current;
    node.addEventListener('book-reveal', searchReveal);
    window.addEventListener('hashchange', followLink);
    window.addEventListener('popstate', followLink);
    followLink();
    return () => {
      node.removeEventListener('book-reveal', searchReveal);
      window.removeEventListener('hashchange', followLink);
      window.removeEventListener('popstate', followLink);
    };
  }, []);

  function toggleActivity(id, summary) {
    // Native details toggles after the click. Save both panels on each history entry.
    const before = openActivities();
    const after = { ...before, [id]: !before[id] };
    const remaining = Object.keys(after).find(key => after[key]);
    const url = new URL(window.location.href);
    const prior = { ...window.history.state, memoryActivities: before };
    if (linkedMemoryTab().tab === 'race' && !Object.values(before).some(Boolean)) {
      prior.bookReturnTo = summary.id;
    }
    window.history.replaceState(prior, '');
    url.searchParams.delete('section');
    url.hash = after[id] ? id : remaining || raceTab;
    const state = { memoryActivities: after };
    if (!remaining) state.bookReturnTo = summary.id;
    window.history.pushState(state, '', url);
  }

  function chooseTab(next) {
    setTab(next);
    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = next === 'desk' ? deskTab : raceTab;
    if (url.href === window.location.href) return;
    // A reader can reach the desk by scrolling without a link to this chapter.
    if (!linkedMemoryTab().tab) {
      const bookReturnTo = tab === 'desk' ? deskTab : raceTab;
      window.history.replaceState({ ...window.history.state, bookReturnTo }, '');
    }
    window.history.pushState({ memoryActivities: openActivities() }, '', url);
  }

  const paged = allocations.filter(({ onDisk }) => onDisk > 0);
  const usedGb = requestedGb - pagingGb;

  function toggleApp(appId) {
    if (appId === 'win') return;
    setDesk(previous => {
      const ids = previous.openAppIds;
      if (!ids.includes('win')) return previous;
      const next = ids.includes(appId) ? ids.filter(id => id !== appId) : [...ids, appId];
      return arrangeDesk(next, previous.cells);
    });
  }

  function usePagedApp() {
    const id = paged[0].app.id;
    setDesk(previous => {
      if (!previous.openAppIds.includes(id)) return previous;
      return arrangeDesk([...previous.openAppIds.filter(other => other !== id), id], previous.cells);
    });
  }

  function navigateTabs(event) {
    const tabs = Array.from(event.currentTarget.querySelectorAll('[role="tab"]'));
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const destination = tabs[(next + tabs.length) % tabs.length];
    destination.focus();
    destination.click();
  }

  return (
    <div ref={lab} id="memory-workshop" className="pw-lab memory-lab" data-book-title="آزمایش حافظه"
      onFocus={event => { if (event.target === lab.current) setTab('desk'); }}>
      <div className="pw-lab-header">
        <div className="pw-lab-title-group">
          <span className="pw-lab-kicker">
            <HardDrive size={14} aria-hidden="true" />
            آزمایش حافظه
          </span>
          <h4 className="pw-lab-title">{tab === 'desk' ? 'وقتی برق می‌رود، چه چیزی در حافظه می‌ماند؟' : 'کدام حافظه زودتر جواب می‌دهد؟'}</h4>
        </div>

        <div className="pw-seg-tabs" role="tablist" aria-label="آزمایش حافظه" onKeyDown={navigateTabs}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'desk'}
            tabIndex={tab === 'desk' ? 0 : -1}
            id={deskTab} aria-controls="memory-desk-panel" data-book-title="میز کار و قطع برق"
            data-book-aliases="وقتی برق می‌رود، چه چیزی در حافظه می‌ماند؟|چقدر جا روی میز رم مانده؟|پر کردن رم|RAM desk"
            data-book-terms="خالی کردن رم خاموش کردن کامپیوتر برنامه‌ها میز حافظه paging memory desk power RAM full"
            className={`pw-seg-tab ${tab === 'desk' ? 'is-active' : ''}`}
            onFocus={() => { if (linkedMemoryTab().tab === 'desk') setTab('desk'); }} onClick={() => chooseTab('desk')}
          >
            <Zap size={14} aria-hidden="true" />
            <span>میز کار و قطع برق</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'race'}
            tabIndex={tab === 'race' ? 0 : -1}
            id={raceTab} aria-controls="storage-race-panel" data-book-title="مسابقهٔ حافظه‌ها"
            data-book-aliases="کدام حافظه زودتر جواب می‌دهد؟|مسابقه حافظه|مسابقه سرعت حافظه|storage race|memory race"
            data-book-terms="کش رم اس اس دی هارد سرعت جواب زمان تاخیر خواندن latency cache ram ssd hdd"
            className={`pw-seg-tab ${tab === 'race' ? 'is-active' : ''}`}
            onFocus={() => { if (linkedMemoryTab().tab === 'race') setTab('race'); }} onClick={() => chooseTab('race')}
          >
            <Play size={14} aria-hidden="true" />
            <span>مسابقهٔ حافظه‌ها</span>
          </button>
        </div>
      </div>

      <div hidden={tab !== 'desk'} id="memory-desk-panel" role="tabpanel" aria-labelledby={deskTab}>
        <div className="pw-lab-body">
          <div className="memory-desk-actions">
            <p>یک برنامه را باز کن و رنگ و نشانش را روی رم پیدا کن. دوباره روی آن بزن تا بسته شود. عددهای کنار برنامه‌ها برای این آزمایش هستند.</p>
            <button type="button" className={powerOn ? 'pw-danger-btn' : 'pw-primary-btn'}
              onClick={() => setDesk(previous => arrangeDesk(previous.openAppIds.length ? [] : ['win']))}>
              {powerOn ? <PowerOff size={16} /> : <Power size={16} />}
              {powerOn ? 'برق را قطع کن' : 'کامپیوتر را روشن کن'}
            </button>
          </div>
          <div className="memory-apps">
            {APPS.map(({ id, name, gb, color, icon: Icon }) => {
              const isOpen = openAppIds.includes(id);
              const isSystem = id === 'win';
              const split = paged.find(({ app }) => app.id === id);
              let appState = isOpen ? 'باز است' : 'باز کن';
              if (!powerOn) appState = 'خاموش';
              else if (isSystem) appState = 'سیستم‌عامل';
              else if (split) appState = fa(split.onDisk) + ' گیگابایت روی اس‌اس‌دی';
              return (
                <button key={id} type="button" className="memory-app"
                  aria-pressed={isOpen} disabled={!powerOn || isSystem}
                  data-system={isSystem} data-paged={Boolean(split)} style={{ '--app-color': color }}
                  onClick={() => toggleApp(id)}>
                  <span className="memory-app-icon"><Icon size={18} aria-hidden="true" /></span>
                  <span className="memory-app-copy"><strong>{name}</strong><small>{split ? fa(split.inRam) + ' گیگابایت روی رم' : fa(gb) + ' گیگابایت'}</small></span>
                  <span className="memory-app-state">{appState}</span>
                </button>
              );
            })}
          </div>
          <div className="pw-mem-split">
            <div className="memory-bay">
              <div className="memory-bay-heading"><MemoryStick aria-hidden="true" size={20} /><h5>رم · میز کار</h5></div>
              <strong className="memory-capacity">{fa(usedGb)} از {fa(RAM_GB)} گیگابایت</strong>
              <div className="memory-cells" role="img" aria-label={`${fa(usedGb)} خانه پر از ۳۲ خانه. ${allocations.map(({ app, inRam }) => app.name + ' ' + fa(inRam)).join('، ')}`}>
                {cells.map((app, i) => {
                  const Icon = app?.icon;
                  return <span key={i} style={{ backgroundColor: app?.color }} title={app?.name || 'خالی'}>
                    {app && app !== cells[i - 1] && <Icon size={12} aria-hidden="true" />}
                  </span>;
                })}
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
              <p>{powerOn
                ? 'نسخهٔ ذخیره‌شدهٔ برنامه اینجا می‌ماند. وقتی آن را باز می‌کنی، رم جای کار به آن می‌دهد.'
                : 'برق قطع است، اما هر شش برنامه هنوز اینجا هستند. دوباره روشن کن و یک برنامه را باز کن.'}</p>
              {pagingGb > 0 && <div className="memory-paging">
                <strong>{fa(pagingGb)} گیگابایت داده در جای موقت</strong>
                {paged.map(({ app, onDisk }) =>
                  <div key={app.id} className="memory-page-row">
                    <app.icon size={16} aria-hidden="true" /><b>{app.name}</b>
                    <div className="memory-pages" role="img" aria-label={`${fa(onDisk)} خانه از ${app.name} روی اس‌اس‌دی`}>
                      {Array.from({ length: onDisk }, (_, i) => <span key={i} style={{ backgroundColor: app.color }} />)}
                    </div>
                  </div>
                )}
                <button type="button" className="memory-page-in pw-ghost-btn" onClick={usePagedApp}>
                  <ArrowLeftRight size={16} aria-hidden="true" /> از {paged[0].app.name} استفاده کن
                </button>
              </div>}
            </div>
          </div>
          <div className="memory-status" role="status" data-paging={pagingGb > 0}>
            <ArrowLeftRight size={17} aria-hidden="true" />
            <span>{pagingGb > 0
              ? `برنامه‌ها ${fa(requestedGb)} گیگابایت می‌خواهند و رم ۳۲ خانه دارد. مدتی است از ${paged[0].app.name} استفاده نکرده‌ای. ${fa(paged[0].onDisk)} خانه‌اش روی اس‌اس‌دی منتظرند. خواندن از آن‌جا کندتر است. دوباره از این برنامه استفاده کن. کدام رنگ روی رم جا باز می‌کند؟`
              : !powerOn ? 'رم خالی است. برای ادامه، کامپیوتر را روشن کن.'
              : usedGb === RAM_GB ? 'تمام ۳۲ خانه پُر است. هنوز هیچ داده‌ای به فضای موقت نرفته. برنامه‌ی باقی‌مانده را هم باز کن. دو خانه‌ی تازه را کجا پیدا می‌کنی؟'
              : `${fa(RAM_GB - usedGb)} گیگابایت جا روی رم مانده است. داده‌های در حال استفاده، همه روی رم جا می‌شوند.`}</span>
          </div>
        </div>
      </div>
      <div hidden={tab !== 'race'} id="storage-race-panel" role="tabpanel" aria-labelledby={raceTab}>
        <StorageRace active={tab === 'race'} pencilRef={pencil} fileRef={files} onToggleActivity={toggleActivity} />
      </div>
    </div>
  );
}
