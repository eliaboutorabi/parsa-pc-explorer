import StorageRace from './StorageRace';
import React, { useState, useId } from 'react';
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
  const groupId = useId();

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
    <div className="pw-lab memory-lab">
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
            id={groupId + '-desk-tab'} aria-controls={groupId + '-desk-panel'}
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
            tabIndex={tab === 'race' ? 0 : -1}
            id={groupId + '-race-tab'} aria-controls={groupId + '-race-panel'}
            className={`pw-seg-tab ${tab === 'race' ? 'is-active' : ''}`}
            onClick={() => setTab('race')}
          >
            <Play size={14} aria-hidden="true" />
            <span>مسابقهٔ حافظه‌ها</span>
          </button>
        </div>
      </div>

      <div hidden={tab !== 'desk'} id={groupId + '-desk-panel'} role="tabpanel" aria-labelledby={groupId + '-desk-tab'}>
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
      </div>
      <div hidden={tab !== 'race'} id={groupId + '-race-panel'} role="tabpanel" aria-labelledby={groupId + '-race-tab'}>
        <StorageRace active={tab === 'race'} />
      </div>
    </div>
  );
}
