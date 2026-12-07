import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  Box,
  BookOpen,
  Compass,
  Binary,
  GitFork,
  LayoutGrid,
  Cpu,
  Flame,
  HardDrive,
  MonitorPlay,
  Zap,
  Globe,
  Award,
  ArrowLeft,
  Lightbulb,
  Sparkles,
  History,
  AlertCircle,
  CheckCircle2,
  Layers,
  Eye,
  EyeOff,
} from 'lucide-react';
import BackgroundPixels from './components/BackgroundPixels';
import HardwareActivity from './components/HardwareActivity';
import PCScene3D from './components/LazyPCScene';
import ChapterOpening from './components/ChapterOpening';
import ExpandableImage from './components/ExpandableImage';
import PartPhotos from './components/PartPhotos';
import { LampGame, BridgeGame, MessageGame, CoolingGame, BatteryCar } from './components/story/WorkshopGames';
import { LandingGame, MouseGame, EnvelopeGame, PainterGame, SoundDetective } from './components/story/DiscoveryGames';
import JumpSteps from './components/story/JumpSteps';
import BunnyGame from './components/bunny/BunnyGame';
import { PartReference, partName } from './components/PartReference';
import CenteredSelect from './components/CenteredSelect';
import BookSearch from './components/SearchModal';
import BinaryPixelStudio from './components/labs/BinaryPixelStudio';
import LogicCpuLab from './components/labs/LogicCpuLab';
import ThermalPhysicsLab from './components/labs/ThermalPhysicsLab';
import MemoryRaceLab from './components/labs/MemoryRaceLab';
import GpuPixelCanvasLab from './components/labs/GpuPixelCanvasLab';
import SoundWaveSynthesizer from './components/labs/SoundWaveSynthesizer';
import InternetPacketLab from './components/labs/InternetPacketLab';
import CableWorkbenchMission from './components/labs/CableWorkbenchMission';
import DoctorPcCapstone from './components/labs/DoctorPcCapstone';
import { PC_PARTS } from './data/pcEducationData';
import {
  CHAPTERS,
  MISSIONS,
  loadProgress,
  saveProgress,
} from './data/courseMeta';

const ICON_MAP = {
  Compass,
  Binary,
  GitFork,
  LayoutGrid,
  Cpu,
  Flame,
  HardDrive,
  MonitorPlay,
  Zap,
  Globe,
  Award,
};

function ChapterIcon({ name, size = 15 }) {
  const Comp = ICON_MAP[name] || Compass;
  return <Comp size={size} aria-hidden="true" />;
}

function Callout({ type = 'note', title, children }) {
  const Icon =
    type === 'tip'
      ? Sparkles
      : type === 'history'
        ? History
        : type === 'important'
          ? AlertCircle
          : Lightbulb;
  return (
    <aside className={`pw-callout pw-callout-${type}`}>
      <div className="pw-callout-hdr">
        <Icon size={16} aria-hidden="true" />
        <span>{title}</span>
      </div>
      <div className="pw-callout-body">{children}</div>
    </aside>
  );
}

function NextChapterBridge({ nextId, label, question, onJump }) {
  return (
    <div className="pw-next-bridge">
      <div className="pw-next-bridge-text">
        <span className="pw-next-eyebrow">ادامهٔ مسیر در فصلِ بعد</span>
        <p>{question}</p>
      </div>
      <button
        type="button"
        className="pw-next-btn"
        onClick={() => onJump(nextId)}
      >
        <span>{label}</span>
        <ArrowLeft size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

function positionBelowHeader(element) {
  const headerHeight = document.querySelector('.pw-header').offsetHeight;
  window.scrollTo({ top: scrollY + element.getBoundingClientRect().top - headerHeight - 10, behavior: 'instant' });
}

function getSystemScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

function getInitialColorScheme(urlTheme) {
  if (urlTheme === 'light' || urlTheme === 'dark') return urlTheme;
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = localStorage.getItem('parsa-color-scheme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore storage errors
  }
  return getSystemScheme();
}

export default function App() {
  const params = useMemoParams();

  const [theme, setTheme] = useState(() => getInitialColorScheme(params.theme));
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 1080);
  const menuButton = useRef(null);
  const sidebar = useRef(null);
  const [playgroundOpen, setPlaygroundOpen] = useState(params.playground);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const panelRef = useRef(null);
  const panelOpener = useRef(null);
  const returnToReference = useRef(null);
  const [referencePart, setReferencePart] = useState(null);
  const [coverGameOpen, setCoverGameOpen] = useState(false);
  const coverGame = useRef(null);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollFraction, setScrollFraction] = useState(0);

  // Persisted learner progress (visited chapters + solved missions)
  const [progress, setProgress] = useState(() => loadProgress());

  // Slide-out Free 3D Playground Drawer State
  const [pgViewMode, setPgViewMode] = useState('assembled');
  const [pgPartId, setPgPartId] = useState(null);
  const [pgExplode, setPgExplode] = useState(params.explode ? 1 : 0);
  const [pgSubExplode, setPgSubExplode] = useState(true);
  const [pgHideCase, setPgHideCase] = useState(false);
  const [pgSocketOpen, setPgSocketOpen] = useState(false);

  const markMissionComplete = useCallback((missionId) => {
    setProgress((prev) => {
      if (prev.missions.includes(missionId)) return prev;
      const next = { ...prev, missions: [...prev.missions, missionId] };
      saveProgress(next);
      return next;
    });
  }, []);

  // Sync `<meta name="color-scheme">` and two-state theme override per modern-web-guidance
  const applySchemeToDocument = useCallback((nextScheme, persist = false) => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const sys = getSystemScheme();
    if (persist) {
      try {
        if (nextScheme === sys) {
          localStorage.removeItem('parsa-color-scheme');
          if (meta) meta.content = 'light dark';
        } else {
          localStorage.setItem('parsa-color-scheme', nextScheme);
          if (meta) meta.content = nextScheme;
        }
      } catch {
        if (meta) meta.content = nextScheme;
      }
    } else if (meta) {
      try {
        const stored = localStorage.getItem('parsa-color-scheme');
        if (stored === 'light' || stored === 'dark') {
          meta.content = stored;
        } else if (params.theme === 'light' || params.theme === 'dark') {
          meta.content = params.theme;
        } else {
          meta.content = 'light dark';
        }
      } catch {
        meta.content = nextScheme;
      }
    }
    const root = document.documentElement;
    root.classList.toggle('light', nextScheme === 'light');
    root.classList.toggle('dark', nextScheme === 'dark');
  }, [params.theme]);

  useEffect(() => {
    applySchemeToDocument(theme, false);
  }, [theme, applySchemeToDocument]);

  // Listen to storage sync across tabs & OS color-scheme changes when following system
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'parsa-color-scheme') {
        const next =
          e.newValue === 'light' || e.newValue === 'dark'
            ? e.newValue
            : getSystemScheme();
        setTheme(next);
      }
    };
    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    const onSystemChange = () => {
      try {
        if (!localStorage.getItem('parsa-color-scheme')) {
          setTheme(getSystemScheme());
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('storage', onStorage);
    mq?.addEventListener?.('change', onSystemChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      mq?.removeEventListener?.('change', onSystemChange);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applySchemeToDocument(next, true);
  };

  useEffect(() => {
    const compact = window.matchMedia('(max-width: 1080px)');
    const resize = () => setSidebarOpen(!compact.matches);
    compact.addEventListener('change', resize);
    return () => compact.removeEventListener('change', resize);
  }, []);

  useEffect(() => {
    if (!sidebarOpen || !window.matchMedia('(max-width: 1080px)').matches) return;
    sidebar.current?.querySelector('[aria-current]')?.focus({ preventScroll: true });
    const dismissOutside = event => {
      if (!sidebar.current?.contains(event.target) && !menuButton.current?.contains(event.target)) {
        setSidebarOpen(false);
      }
    };
    const dismissWithEscape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        setSidebarOpen(false);
        menuButton.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', dismissWithEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', dismissWithEscape);
    };
  }, [sidebarOpen]);

  // Scroll-spy + Progress persistence
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const frac =
        docHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / docHeight))
          : 0;
      setScrollFraction(frac);

      const offset = window.innerHeight * 0.28;
      let current = params.focus || 'hero';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (
          el &&
          el.getClientRects().length > 0 &&
          el.getBoundingClientRect().top <= offset
        ) {
          current = ch.id;
        }
      }
      setActiveSection(current);
      setProgress((prev) => {
        if (prev.visited.includes(current)) return prev;
        const next = { ...prev, visited: [...prev.visited, current] };
        saveProgress(next);
        return next;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    const targetId = window.location.hash.slice(1) || params.section || params.focus;
    const targetEl = document.getElementById(targetId);
    if (!targetEl?.getClientRects().length) {
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }

    const positionAtTarget = () => positionBelowHeader(targetEl);
    // Let fonts, images and the mobile sidebar settle without losing the deep link.
    const layout = new ResizeObserver(positionAtTarget);
    const gestures = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    const stopFollowing = () => {
      layout.disconnect();
      gestures.forEach(event => window.removeEventListener(event, stopFollowing));
    };
    positionAtTarget();
    onScroll();
    layout.observe(document.body);
    gestures.forEach(event => window.addEventListener(event, stopFollowing, { passive: true }));
    const settleTimeout = window.setTimeout(stopFollowing, 5000);
    return () => {
      stopFollowing();
      window.clearTimeout(settleTimeout);
      window.removeEventListener('scroll', onScroll);
    };
  }, [params.focus]);

  const scrollToChapter = useCallback((id, targetId = id) => {
    const el = document.getElementById(targetId);
    if (!el) return;

    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = targetId;
    if (params.focus && params.focus !== id) {
      if (id === 'hero') url.searchParams.delete('focus');
      else url.searchParams.set('focus', id);
      window.location.assign(url);
      return;
    }
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    if (window.innerWidth <= 1080) setSidebarOpen(false);
    setActiveSection(id);
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
    // Jump directly so chapters passed on the way aren't marked as visited.
    positionBelowHeader(el);
  }, [params.focus]);

  useEffect(() => {
    if (!coverGameOpen) return;
    const game = coverGame.current;
    game.querySelector('.bunny-jump')?.focus({ preventScroll: true });
    if (game.getBoundingClientRect().top > window.innerHeight / 3) positionBelowHeader(game);
  }, [coverGameOpen]);

  const selectedPgPart = PC_PARTS.find(part => part.id === pgPartId);
  const selectModel = (partId) => {
    setPgPartId(partId);
    setPgViewMode('isolated');
    setPgSubExplode(false);
    if (partId === 'case') setPgHideCase(false);
  };

  const openPartInPlayground = (partId, fromReference = false) => {
    if (!fromReference) panelOpener.current = document.activeElement;
    setReferencePart(fromReference ? partId : null);
    selectModel(partId);
    setCheatSheetOpen(false);
    setPlaygroundOpen(true);
  };

  const closePanel = useCallback(() => {
    setCheatSheetOpen(false);
    setPlaygroundOpen(false);
    setReferencePart(null);
    const opener = panelOpener.current || document.querySelector('.pw-header .is-playground');
    opener?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const returnRow = returnToReference.current && document.getElementById('reference-' + returnToReference.current);
    (returnRow || panel.querySelector('.pw-side-panel-hdr button'))?.focus({ preventScroll: !returnRow });
    returnToReference.current = null;
    const escape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented && event.target.tagName !== 'SELECT') {
        event.preventDefault();
        closePanel();
      }
    };
    panel.addEventListener('keydown', escape);
    return () => panel.removeEventListener('keydown', escape);
  }, [playgroundOpen, cheatSheetOpen, closePanel]);

  const missionsCount = progress.missions.length;
  const currentChapter = CHAPTERS.find(chapter => chapter.id === activeSection) || CHAPTERS[0];

  return (
    <div
      className={`pw-app ${theme === 'light' ? 'is-light' : 'is-dark'}`}
      dir="rtl"
    >
      <BackgroundPixels theme={theme} />

      {/* ── Fixed 48px Header with Continuous Thread Rail (TerminalVibes craft) ── */}
      <header className="pw-header">
        <div className="pw-header-right">
          <button
            type="button"
            className="pw-icon-btn"
            ref={menuButton}
            aria-controls="book-contents"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="باز و بسته کردن فهرست فصل‌ها"
            aria-expanded={sidebarOpen}
          >
            <Menu size={17} />
          </button>
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToChapter('hero');
            }}
            className="pw-wordmark"
          >
            <span className="pw-logo-dot" aria-hidden="true" />
            <span>کارگاهِ کامپیوترِ پارسا</span>
            <span className="pw-wordmark-sub">کتابِ تعاملیِ سه‌بعدی</span>
          </a>
        </div>

        <nav className="pw-thread-rail" aria-label="مسیر فصل‌های کتاب">
          <div className="pw-trail-caption">
            <strong>
              {currentChapter.partLabel}
              {currentChapter.id !== 'hero' && <span className="pw-trail-name">{currentChapter.navLabel}</span>}
            </strong>
            <span>{missionsCount.toLocaleString('fa-IR')} از {MISSIONS.length.toLocaleString('fa-IR')} مأموریت</span>
          </div>
          <div className="pw-thread-nodes">
            {CHAPTERS.map(ch => (
              <button
                key={ch.id}
                type="button"
                className="pw-thread-node"
                data-visited={progress.visited.includes(ch.id)}
                data-solved={Boolean(ch.missionId && progress.missions.includes(ch.missionId))}
                aria-current={activeSection === ch.id ? 'step' : undefined}
                aria-label={ch.partLabel + '، ' + ch.navLabel}
                onClick={() => scrollToChapter(ch.id)}
              />
            ))}
          </div>
        </nav>

        <div className="pw-header-left">
          <BookSearch onNavigate={scrollToChapter} />

          <button
            type="button"
            className={`pw-hdr-btn is-playground ${playgroundOpen ? 'is-active' : ''}`}
            aria-label="میز سه‌بعدی"
            aria-expanded={playgroundOpen}
            aria-controls={playgroundOpen ? 'part-workbench' : undefined}
            onClick={event => {
              panelOpener.current = event.currentTarget;
              setReferencePart(null);
              setPlaygroundOpen(v => !v);
              setCheatSheetOpen(false);
            }}
          >
            <Box size={14} aria-hidden="true" />
            <span className="pw-hdr-btn-lbl">میزِ سه‌بعدیِ آزاد</span>
          </button>

          <button
            type="button"
            className={`pw-hdr-btn is-cheatsheet ${cheatSheetOpen ? 'is-active' : ''}`}
            aria-label="شناسنامهٔ قطعه‌ها"
            aria-expanded={cheatSheetOpen}
            aria-controls={cheatSheetOpen ? 'part-reference' : undefined}
            onClick={event => {
              panelOpener.current = event.currentTarget;
              setReferencePart(null);
              setCheatSheetOpen(v => !v);
              setPlaygroundOpen(false);
            }}
          >
            <BookOpen size={14} aria-hidden="true" />
            <span className="pw-hdr-btn-lbl">شناسنامهٔ ۱۰ قطعه</span>
          </button>

          <button
            type="button"
            className="pw-icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'تغییر به پوستهٔ روشن' : 'تغییر به پوستهٔ تاریک'}
            title={theme === 'dark' ? 'پوستهٔ روشن (کاغذی)' : 'پوستهٔ تاریک (کارگاه)'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* ── Right RTL Navigation Sidebar ──────────────────────────────────── */}
      <aside
        id="book-contents"
        ref={sidebar}
        className={`pw-sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="فهرست فصل‌های کتاب"
      >
        <div className="pw-sidebar-inner">
          {sidebarOpen && (
            <div className="pw-sidebar-head">
              <span>فهرستِ سفر</span>
              <span className="pw-tabular">
                {Math.round(scrollFraction * 100).toLocaleString('fa-IR')}٪
              </span>
            </div>
          )}

          <nav className="pw-nav-list">
            {CHAPTERS.map((ch) => {
              const isActive = activeSection === ch.id;
              const isMissionDone =
                ch.missionId && progress.missions.includes(ch.missionId);
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`pw-nav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => scrollToChapter(ch.id)}
                  aria-label={ch.navLabel}
                  aria-current={isActive ? 'location' : undefined}
                  title={ch.navLabel}
                >
                  <span className="pw-nav-icon">
                    <ChapterIcon name={ch.icon} size={15} />
                  </span>
                  {sidebarOpen && (
                    <span className="pw-nav-text">
                      <span className="pw-nav-label">{ch.navLabel}</span>
                      {ch.missionId && (
                        <span
                          className={`pw-nav-mission-dot ${isMissionDone ? 'is-done' : ''}`}
                          title={isMissionDone ? 'ماموریت حل شد' : 'ماموریت عملی'}
                        >
                          {isMissionDone ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <span className="pw-rhomboid" />
                          )}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {sidebarOpen && (
            <div className="pw-sidebar-parts">
              <div className="pw-sidebar-parts-hdr">
                قطعه‌ها روی میز سه‌بعدی
              </div>
              <div className="pw-sidebar-parts-grid">
                {PC_PARTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pw-part-mini-pill"
                    aria-pressed={playgroundOpen && pgViewMode === 'isolated' && pgPartId === p.id}
                    onClick={() => openPartInPlayground(p.id)}
                  >
                    <span
                      className="pw-part-dot"
                      style={{ backgroundColor: p.tone }}
                    />
                    <span>{partName(p.id)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Slide-Out Free 3D Hardware Playground Drawer ──────────────────── */}
      {playgroundOpen && (
        <aside id="part-workbench" className="pw-side-panel" ref={panelRef} aria-label="میز سه‌بعدی آزاد">
          <div className="pw-side-panel-hdr">
            <div>
              <strong>{pgViewMode === 'isolated' && selectedPgPart ? partName(pgPartId) : 'میز سه‌بعدی قطعه‌ها'}</strong>
              <span>برای چرخاندن مدل، روی آن بکش.</span>
            </div>
            <button
              type="button"
              className="pw-icon-btn"
              onClick={closePanel}
              aria-label="بستن میز سه‌بعدی"
            >
              <X size={17} />
            </button>
          </div>

          <div className="pw-side-panel-controls">
            <div className="pw-pill-row">
              <button
                type="button"
                className={`pw-pill-btn ${pgViewMode === 'assembled' ? 'is-active' : ''}`}
                onClick={() => {
                  setPgViewMode('assembled');
                  setPgPartId(null);
                }}
              >
                <Box size={13} />
                <span>کیسِ کامل</span>
              </button>
              <button
                type="button"
                className={`pw-pill-btn ${pgViewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => {
                  setPgViewMode('grid');
                  setPgPartId(null);
                }}
              >
                <LayoutGrid size={13} />
                <span>چیدمانِ ۱۰ قطعه</span>
              </button>
              <button
                type="button"
                className={`pw-pill-btn ${pgHideCase ? 'is-active' : ''}`}
                onClick={() => setPgHideCase((v) => !v)}
              >
                {pgHideCase ? <Eye size={13} /> : <EyeOff size={13} />}
                <span>{pgHideCase ? 'نمایشِ قاب' : 'مخفیِ قاب'}</span>
              </button>
              <button
                type="button"
                className={`pw-pill-btn ${pgSocketOpen ? 'is-active' : ''}`}
                onClick={() => setPgSocketOpen((v) => !v)}
              >
                <Cpu size={13} />
                <span>سوکتِ CPU</span>
              </button>
              {pgViewMode === 'isolated' && (
                <button
                  type="button"
                  className={`pw-pill-btn ${pgSubExplode ? 'is-active' : ''}`}
                  onClick={() => setPgSubExplode((v) => !v)}
                >
                  <Layers size={13} />
                  <span>{pgSubExplode ? 'بستنِ لایه‌ها' : 'باز کردنِ لایه‌ها'}</span>
                </button>
              )}
            </div>

            {pgViewMode === 'assembled' && (
              <label className="pw-explode-slider">
                <span>درجهٔ انفجار:</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={pgExplode}
                  onChange={(e) => setPgExplode(parseFloat(e.target.value))}
                  className="pw-range"
                />
                <strong className="pw-tabular">
                  {Math.round(pgExplode * 100)}٪
                </strong>
              </label>
            )}

            <label className="part-picker">
              <span>قطعه‌ی روی میز</span>
              <CenteredSelect value={pgViewMode === 'isolated' ? pgPartId || '' : ''}
                onChange={event => selectModel(event.target.value)}>
                <option value="" disabled>یک قطعه انتخاب کن</option>
                {PC_PARTS.map(part => <option key={part.id} value={part.id}>{partName(part.id)}</option>)}
              </CenteredSelect>
            </label>
            {pgViewMode === 'isolated' && selectedPgPart && (
              <details className="part-specs" key={selectedPgPart.id}>
                <summary>مدل و کار این قطعه</summary>
                <bdi dir="ltr">{selectedPgPart.modelName}</bdi>
                <p>{selectedPgPart.whatItDoes}</p>
              </details>
            )}
            {referencePart && (
              <button type="button" className="part-reference-back" onClick={() => {
                returnToReference.current = referencePart;
                setPlaygroundOpen(false);
                setCheatSheetOpen(true);
              }}><BookOpen size={14} aria-hidden="true" /> بازگشت به شناسنامهٔ قطعه‌ها</button>
            )}
          </div>

          <div className="pw-side-panel-stage">
            <PCScene3D
              selectedPartId={pgPartId}
              onSelectPart={(id) => {
                setPgPartId(id);
                setPgViewMode('isolated');
              }}
              exploded={pgViewMode === 'assembled' && pgExplode > 0.85}
              explodeAmount={pgViewMode === 'assembled' ? pgExplode : 0}
              subExplode={pgSubExplode}
              hideCaseShell={pgHideCase}
              socketOpen={pgSocketOpen}
              doorOpen={pgSocketOpen}
              viewMode={pgViewMode}
              theme={theme}
            />
          </div>
        </aside>
      )}

      {/* ── Slide-Out Hardware Cheat Sheet Drawer ─────────────────────────── */}
      {cheatSheetOpen && (
        <PartReference panelRef={panelRef} onClose={closePanel}
          onSelect={partId => openPartInPlayground(partId, true)} />
      )}

      {/* ── Main Scrollable Interactive Book (<main>) ─────────────────────── */}
      <main
        id="main-content"
        className={`pw-main ${sidebarOpen ? 'with-sidebar' : 'with-rail'} ${
          playgroundOpen ? 'with-playground' : ''
        } ${params.focus ? 'with-focus' : ''}`}
      >
        {/* ══════════════════════════════════════════════════════════════════
            HERO: Signature Workshop Opening & Full 468-Piece 3D Explosion
           ══════════════════════════════════════════════════════════════════ */}
        <section id="hero" className={`pw-chapter pw-hero-section ${params.focus === 'hero' ? 'is-focused' : ''}`}>
          <div className="pw-chapter-inner">
            <div className="pw-story-cover">
              <div className="pw-story-copy">
                <h1 className="pw-hero-title">سفر به درون کامپیوتر پارسا</h1>
                <p>پارسا دکمه را زد. چراغ‌ها روشن شدند. پشت شیشه، یک پنکه‌ی کوچک شروع به چرخیدن کرد. تو هم آن را در عکس می‌بینی؟</p>
                <p>این جعبه «کیس» نام دارد. بیا ببینیم داخلش چه خبر است!</p>
                <p>به عکس نگاه کن. روی صفحه یک مکعب آبی می‌بینی. پارسا دستش را روی ماوس گذاشته. اگر در یک برنامه‌ی نقاشی رنگ آبی را انتخاب کند، ماوس انتخابش را خبر می‌دهد. قطعه‌های توی کیس با هم کار می‌کنند تا رنگ تازه روی صفحه پیدا شود.</p>
                <nav className="pw-story-paths" aria-label="یک داستان انتخاب کن">
                  <button type="button" aria-expanded={coverGameOpen} aria-controls="cover-bunny" onClick={() => setCoverGameOpen(v => !v)}>
                    <span aria-hidden="true">🐇</span> {coverGameOpen ? 'بستن بازی خرگوش' : 'با خرگوش بپر'}
                  </button>
                  <button type="button" onClick={() => scrollToChapter('part-7', 'play-painters')}>
                    <span aria-hidden="true">🎨</span> با نقطه‌ها نقاشی کن
                  </button>
                </nav>
              </div>
              <ExpandableImage
                src="./illustrations/parsa-and-robot.jpg"
                alt="پارسا پشت کامپیوتر، کنار یک ربات کوچک و یک مکعب آبی روی صفحه"
                width={1199}
                height={1312}
                eager
                hero
              />
            </div>

            <div id="cover-bunny" ref={coverGame} hidden={!coverGameOpen}>
              {coverGameOpen && <BunnyGame expanded activityId={null} />}
            </div>

            <HardwareActivity
              id="activity-hero-explode"
              badge="مدل سه‌بعدی"
              title="داخل کامپیوتر پارسا"
              subtitle="«باز کردن در شیشه‌ای» را بزن. حالا دنبال فن بگرد."
              initialViewMode="assembled"
              initialExplodeAmount={params.explode ? 1 : 0}
              initialSocketOpen={params.socket}
              initialDoorOpen={params.socket}
              showExplosionSlider={true}
              showCaseControls={true}
              theme={theme}
            />

            <PartPhotos items={['case']} />

            <div className="pw-intro-accordions">
              <p className="pw-muted-note">اگر کمک خواستی، یکی از این دو بخش را باز کن.</p>

              <details className="pw-details">
                <summary>چطور مدل را بچرخانم؟</summary>
                <div className="pw-details-body">
                  <div className="pw-flow-strip">
                    <div>
                      <strong>کشیدنِ ماوس</strong>
                      <span>مدل را بچرخان</span>
                    </div>
                    <span className="pw-flow-arrow" aria-hidden="true">←</span>
                    <div>
                      <strong>اسکرول (چرخِ ماوس)</strong>
                      <span>قطعه را از نزدیک ببین</span>
                    </div>
                    <span className="pw-flow-arrow" aria-hidden="true">←</span>
                    <div>
                      <strong>نمای پرتوِ ایکس (گزینهٔ ۴)</strong>
                      <span>جای قطعه را در کیس ببین</span>
                    </div>
                  </div>
                  <p>با حل کردن هر مأموریت یک نشان می‌گیری. نشان‌هایت را بالای صفحه ببین.</p>
                </div>
              </details>

              <details className="pw-details">
                <summary>اسم و مدل قطعه‌ها</summary>
                <div className="pw-details-body">
                  <div className="pw-table-wrap">
                    <table className="pw-table">
                      <thead>
                        <tr>
                          <th>قطعه</th>
                          <th>مدلِ دقیقِ نصب‌شده</th>
                          <th>نقشِ اصلی در سیستم</th>
                        </tr>
                      </thead>
                      <tbody>
                        {PC_PARTS.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <strong style={{ color: p.tone }}>{p.shortName}</strong>
                            </td>
                            <td dir="ltr" className="pw-mono-cell">
                              {p.modelName}
                            </td>
                            <td>{p.kidTitle}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            </div>

            <NextChapterBridge
              nextId="part-1"
              label="پرش خرگوش"
              question="وقتی دکمه‌ی پرش را می‌زنی، توی بازی چه می‌شود؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 1: Input, Processing, Memory, Output & Binary (0 and 1)
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-1"
          className={`pw-chapter ${params.focus === 'part-1' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۱"
              title="خرگوش چطور می‌پرد؟"
              src="./illustrations/concept_ipmo_workshop.jpg"
              alt="چهار ایستگاه اصلی در کارگاه کامپیوتر: ورودی، پردازش، حافظه و خروجی"
              caption="ماوس پیام را می‌فرستد. کامپیوتر روی آن کار می‌کند و نتیجه را نشان می‌دهد."
            >
              در بازی، پارسا دکمه‌ای را می‌زند و خرگوش از روی سنگ می‌پرد. بین زدن دکمه و پریدن خرگوش چه می‌گذرد؟
            </ChapterOpening>
            <p>فرض کن خرگوش کنار یک سنگ ایستاده. اگر پارسا با انگشت روی میز بزند، بازی ادامه پیدا می‌کند و خرگوش همان‌جا می‌ماند. اما اگر دکمه‌ی پرش را بزند، بازی خبرش را می‌گیرد. بیا این خبر را از انگشت پارسا تا تصویر خرگوش دنبال کنیم.</p>
            <BunnyGame expanded />

            <div className="pw-subsection">
              <h3>یک پرش، چهار کار</h3>

              <JumpSteps />
              <LandingGame />
            </div>

            <div className="pw-subsection">
              <h3 id="binary-paint">با صفر و یک نقاشی کن</h3>
              <p>کامپیوتر چطور با دو نشانه یک عکس رنگی می‌سازد؟ از یک چراغ شروع کن. وقتی خاموش است به آن بگو «صفر». وقتی روشن است به آن بگو «یک».</p>
              <div className="pw-binary-pair">
                <LampGame />
                <PartPhotos items={['led']} />
              </div>
              <h4 className="pw-reading-subtitle">از چراغ تا پیکسل</h4>
              <p>به هر صفر یا یک می‌گوییم «بیت». هشت بیت کنار هم یک «بایت» می‌سازند. در عکس پارسا، همین هشت بیت رنگ چهار خانه را نشان می‌دهند. یکی از کلیدها را بزن و ببین کدام خانه عوض می‌شود.</p>
              <p>حالا «با خانه‌ها نقاشی کن» را باز کن. یک خانه‌ی خالی را رنگ کن و به عددهای همان ردیف نگاه کن. فقط یک صفر به یک تبدیل شد. دوباره همان خانه را بزن. می‌بینی که می‌شود با عوض کردن یک نشانه، بخشی از تصویر را پاک کرد.</p>

              <BinaryPixelStudio
                missionSolved={progress.missions.includes('mission-binary-lock')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            <div className="pw-subsection">
              <h3>یک کامپیوتر به بزرگی یک اتاق!</h3>
              <p>بعضی از کامپیوترهای قدیمی یک اتاق را پر می‌کردند! حالا روی یک تراشه به اندازه‌ی ناخنت، میلیاردها کلید کوچک جا می‌شود.</p>
              <p>آن روزها، برای ساختن بعضی از این کلیدها از لامپ‌های شیشه‌ای استفاده می‌کردند. هزاران لامپ جا می‌خواست و گرما می‌ساخت. وقتی مهندس‌ها یاد گرفتند کلیدها را روی یک تکه‌ی کوچک بسازند، کامپیوتر هم کوچک‌تر شد. گوشی‌ای که توی جیب جا می‌شود، خودش یک کامپیوتر کوچک است.</p>

              <ExpandableImage
                src="./illustrations/concept_history_timeline.jpg"
                alt="چهار دوران تاریخ کامپیوتر: چرتکه و چرخ‌دنده، لامپ‌های خلأ ENIAC، دیسک یک‌تنی ۱۹۵۶ و تراشه و کارت گرافیک مدرن"
                caption="از چرتکه تا تراشه را نگاه کن. کدام وسیله از همه کوچک‌تر است؟"
              />

              <PartPhotos items={['abacus', 'tube', 'eniac', 'disk1956']} />
              <Callout type="history" title="یک حشره در کامپیوتر!">
                سال‌ها پیش، یک شب‌پره بین کلیدهای یک کامپیوتر گیر کرد. کسانی که دستگاه را درست کردند، حشره را در دفترشان چسباندند. هنوز هم به ایراد برنامه می‌گوییم «باگ». این کلمه در انگلیسی یعنی حشره!
              </Callout>
              <PartPhotos items={['moth']} />
            </div>

            <NextChapterBridge
              nextId="part-2"
              label="بازی با کلیدها"
              question="با دو کلید می‌توانی یک چراغ را روشن کنی؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 2: Transistors, Logic Gates & The Real Half-Adder
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-2"
          className={`pw-chapter ${params.focus === 'part-2' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۲"
              title="بازی با دو کلید"
              src="./illustrations/concept_transistor_gates.jpg"
              alt="مقطع ماکرو از یک تراشه سیلیکونی که در آن دو رودخانه برق طلایی در یک دروازه منطقی AND به هم می‌رسند"
              caption="دو راه را با انگشت دنبال کن. هر دو باید روشن باشند تا چراغ روشن شود."
            >
              فرض کن برای روشن شدن یک چراغ باید دو کلید را با هم بزنی. اگر فقط یکی را بزنی، چه می‌شود؟
            </ChapterOpening>
            <LampGame two />

            <div className="pw-subsection">
              <h3 id="transistor-photos">کلیدی کوچک‌تر از دانه‌ی شن</h3>
              <p>درون تراشه، کلیدهای خیلی ریزی هست. اسم هر کلید «ترانزیستور» است. برق می‌تواند آن را روشن یا خاموش کند.</p>
              <PartPhotos items={['transistor', 'optic']} />
              <p>یک پل کوچک را تصور کن. وقتی پل پایین است، ماشین‌ها رد می‌شوند. وقتی بالا می‌رود، باید بایستند. ترانزیستور هم می‌تواند راه عبور برق را باز کند یا ببندد. برای این کار انگشتی روی کلید نمی‌زند؛ یک پیام برقی آن را کنترل می‌کند.</p>
              <BridgeGame />


              <PartPhotos items={['logic']} />
              <p>در بازی زیر، قانون «و» را انتخاب کن. یک کلید را روشن کن. حالا دومی را هم روشن کن. چراغ کی روشن شد؟</p>
              <p>حالا یکی از کلیدها را خاموش کن و به چراغ نگاه کن. بعد قانون «یا» را انتخاب کن. این بار همان یک کلید روشن کافی است. مثل خانه‌ای که دو زنگ دارد؛ هر کدام را بزنی، صاحب‌خانه باخبر می‌شود.</p>
              <BunnyGame lesson="gate" />

              <LogicCpuLab
                initialMode="gates"
                missionSolved={progress.missions.includes('mission-logic-alarm')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            <NextChapterBridge
              nextId="part-3"
              label="شهر مادربرد"
              question="پیام چطور از یک قطعه به قطعه‌ی دیگر می‌رسد؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 3: The 10-Piece Knolling Workbench & Motherboard City
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-3"
          className={`pw-chapter ${params.focus === 'part-3' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۳"
              title="گشتی در شهر مادربرد"
              src="./illustrations/motherboard_city.jpg?v=2"
              alt="مادربرد به شکل یک شهر شبانه با بزرگراه‌های مسی نورانی و گنبد مرکزی پردازنده"
              caption="این خط‌های باریک، راه پیام‌ها بین قطعه‌ها هستند."
            >
              در این میز مجازی، قطعه‌های کامپیوتر را کنار هم چیده‌ایم. روی یکی بزن و از نزدیک نگاهش کن.
            </ChapterOpening>
            <p>اول بزرگ‌ترین تخته را پیدا کن. این همان مادربرد است. بعد قطعه‌ای را پیدا کن که دو پنکه رویش دارد. روی میز جدا از هم هستند، اما داخل کیس باید به هم وصل شوند. وگرنه کارت گرافیک چطور خبردار می‌شود که بازی چه تصویری می‌خواهد؟</p>

            <HardwareActivity
              id="activity-grid-10"
              badge="میز قطعه‌ها"
              title="ده قطعه‌ی کامپیوتر"
              subtitle="روی یک قطعه بزن تا بزرگ‌تر ببینی."
              initialViewMode="grid"
              showSubExplodeToggle={true}
              showPartViews={true}
              theme={theme}
            />

            <div className="pw-subsection">
              <h3>راه‌های باریک روی مادربرد</h3>
              <PartPhotos items={['motherboard']} />
              <p>مادربرد مثل یک شهر است. خط‌های باریک روی آن مثل خیابان‌اند. از این راه‌ها قطعه‌ها برای هم پیام می‌فرستند.</p>
              <p>به عکس نگاه کن. بعضی راه‌ها از کنار جای پردازنده می‌گذرند و به شیار رَم می‌رسند. وقتی پردازنده امتیاز بازی را لازم دارد، از همین راه‌ها آن را از رَم می‌گیرد. روی مادربرد چیزی مثل ماشین حرکت نمی‌کند؛ خبر به شکل پیام برقی می‌رسد.</p>
              <BunnyGame lesson="board" />


              <div className="pw-card-grid-2">
                <div className="pw-concept-card">
                  <span className="pw-concept-tag"><span className="pw-story-icon" aria-hidden="true">🏠</span>جای تراشه</span>
                  <h4>جای پردازنده</h4>
                  <PartPhotos items={['socket']} />
                  <p>پردازنده اینجا می‌نشیند. یک گیره آن را سر جایش نگه می‌دارد. زیرش تعداد زیادی جای تماس کوچک هست. وقتی درست کنار هم قرار بگیرند، برق و پیام بین مادربرد و پردازنده رد و بدل می‌شود.</p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag"><span className="pw-story-icon" aria-hidden="true">🛤️</span>شیار بلند</span>
                  <h4>جای کارت گرافیک</h4>
                  <PartPhotos items={['pcie']} />
                  <p>کارت گرافیک در این شیار بلند جا می‌گیرد. لبه‌ی کارت را در تصویر ببین. ردیف خط‌های طلایی روی آن با داخل شیار تماس پیدا می‌کند. از همین راه، اطلاعات تصویر به کارت می‌رسد.</p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag"><span className="pw-story-icon" aria-hidden="true">🚦</span>تراشه</span>
                  <h4>راهنمای پیام‌ها</h4>
                  <PartPhotos items={['chipset']} />
                  <p>این تراشه کمک می‌کند پیام وسایلی مثل ماوس به مقصد برسد. فرض کن پارسا هم‌زمان ماوس را تکان بدهد و یک عکس باز کند. هر خبر باید به جای خودش برسد. این تراشه بخشی از رفت‌وآمد پیام‌ها را اداره می‌کند.</p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag"><span className="pw-story-icon" aria-hidden="true">🕰️</span>باتری</span>
                  <h4>باتری ساعت</h4>
                  <PartPhotos items={['battery']} />
                  <p>این باتری گرد کمک می‌کند ساعت کامپیوتر در زمان خاموشی هم کار کند. ساعت برق خیلی کمی لازم دارد. وقتی کامپیوتر را دوباره روشن می‌کنی، به کمک همین باتری می‌داند صبح شده یا هنوز شب است.</p>
                </div>
              </div>

              <MessageGame />

              <HardwareActivity
                id="activity-motherboard"
                badge="مدل سه‌بعدی"
                title="مادربرد"
                subtitle="با ذره‌بین، جای پردازنده را پیدا کن."
                initialViewMode="isolated"
                initialPartId="motherboard"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ اهرمِ سوکت و لایه‌های مادربرد"
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
              />
            </div>

            <NextChapterBridge
              nextId="part-4"
              label="پردازنده"
              question="چه کسی امتیازهای پارسا را جمع می‌زند؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 4: CPU (Intel Core i5-12400F) & Live Fetch-Decode-Execute
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-4"
          className={`pw-chapter ${params.focus === 'part-4' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۴"
              title="چه کسی دستور بازی را انجام می‌دهد؟"
              src="./illustrations/concept_cpu_fetch_execute.jpg"
              alt="مقطع داخلی پردازنده ۶ هسته‌ای زیر کلاهک نقره‌ای با ساعت مرکزی و ۱۷۰۰ پین طلایی"
              caption="زیر این کلاهک، پردازنده دستورهای بازی را انجام می‌دهد."
            >
              فرض کن بازی می‌گوید «یک امتیاز به پارسا بده». قطعه‌ای که این دستور را انجام می‌دهد «پردازنده» نام دارد.
            </ChapterOpening>
            <p>پارسا در بازی پنج ستاره دارد. چهار ستاره‌ی دیگر پیدا می‌کند. سازنده‌ی بازی از قبل نوشته که هر ستاره به امتیاز اضافه شود. پردازنده آن دستور را دنبال می‌کند و جواب تازه، یعنی نُه، را نگه می‌دارد.</p>
            <PartPhotos items={['cpu', 'cpuunder']} />
            <BunnyGame lesson="score" expanded />


            <div className="pw-subsection">
              <h3>نوبت دستور بعدی است</h3>
              <p>پردازنده یک دستور را می‌گیرد، می‌فهمد چه کاری باید بکند و آن را انجام می‌دهد. بعد سراغ دستور بعدی می‌رود. در بازی زیر، قدم‌هایش را یکی‌یکی ببین.</p>
              <p>در بازی زیر «قدم بعدی» را چند بار بزن. اول عدد ۵ وارد خانه‌ی کوچکی در پردازنده می‌شود. در دستور بعدی، ۴ به آن اضافه می‌شود. حالا حدس بزن اگر دستور سوم جواب را دو برابر کند، چه عددی روی صفحه می‌بینی؟ تا دستور نمایش پیش برو و حدست را بررسی کن.</p>

              <LogicCpuLab
                initialMode="cpu"
                missionSolved={progress.missions.includes('mission-logic-alarm')}
                onMissionComplete={markMissionComplete}
              />

              <HardwareActivity
                id="activity-cpu"
                badge="مدل سه‌بعدی"
                title="پردازنده"
                subtitle="در مدل، کلاهک نقره‌ای را بلند کن."
                initialViewMode="isolated"
                initialPartId="cpu"
                showSubExplodeToggle={true}
                subExplodeLabel="برداشتنِ کلاهکِ نقره‌ای (IHS)"
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
              />
            </div>

            <NextChapterBridge
              nextId="part-5"
              label="پنکه‌ی کامپیوتر"
              question="وقتی پردازنده گرم می‌شود، چه چیزی خنکش می‌کند؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 5: Thermal Physics, Heatpipes, Cooler & 3 Case Fans
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-5"
          className={`pw-chapter ${params.focus === 'part-5' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۵"
              title="پنکه‌ی کوچک چه کار می‌کند؟"
              src="./illustrations/cooling_heatpipes.jpg?v=2"
              alt="کولر برجکی با ۴ لوله حرارتی مسی و فن نورانی که باد خنک را از میان پره‌های آلومینیومی عبور می‌دهد"
              caption="لوله‌های مسی را از پردازنده تا پره‌ها دنبال کن."
            >
              وقتی پردازنده کار می‌کند، گرم می‌شود. کنارش یک پنکه‌ی کوچک هست که به آن «فن» می‌گوییم.
            </ChapterOpening>
            <p>لوله‌های مسی گرما را از پردازنده می‌گیرند و به پره‌های فلزی می‌رسانند. فن بین پره‌ها هوا می‌دمد تا خنک شوند.</p>
            <p>چرا به جای یک تکه فلز کلفت، این همه پره‌ی نازک می‌بینی؟ یک حوله‌ی خیس را تصور کن. وقتی آن را باز می‌کنی، هوای بیشتری به آن می‌رسد. پره‌ها هم سطح بیشتری جلوی هوا می‌گذارند. فن هوای گرم کنارشان را دور می‌کند و هوای خنک‌تر جایش را می‌گیرد.</p>
            <PartPhotos items={['fan', 'heatsink', 'paste']} />
            <CoolingGame />


            <div className="pw-subsection">
              <h3>ببین فن چقدر خنک می‌کند</h3>
              <p>در بازی زیر، سرعت فن را بیشتر کن. عدد روی دماسنج بالا می‌رود یا پایین؟</p>
              <p>برای اینکه بفهمی تغییر از کجا آمده، بازی و تعداد فن‌ها را همان‌طور نگه دار. چند لحظه به دماسنج نگاه کن. بعد فقط سرعت فن را زیاد کن و کمی صبر کن. با این مقایسه می‌فهمی باد بیشتر چه اثری روی دما گذاشته است.</p>

              <ThermalPhysicsLab
                missionSolved={progress.missions.includes('mission-thermal-rescue')}
                onMissionComplete={markMissionComplete}
              />

              <HardwareActivity
                id="activity-cooler"
                badge="مدل سه‌بعدی"
                title="فن و خنک‌کننده"
                subtitle="پره‌ها را پیدا کن. فن کنار کدام قسمت است؟"
                initialViewMode="isolated"
                initialPartId="cpu_cooler"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۱۰ قطعهٔ کولرِ برجکی"
                showPartViews={true}
                theme={theme}
              />
            </div>

            <NextChapterBridge
              nextId="part-6"
              label="میز و کشوی حافظه"
              question="نقاشی ذخیره‌شده‌ات شب کجا می‌ماند؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 6: Dual Memory — RAM (32GB DDR4) vs. SSD (256GB SATA)
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-6"
          className={`pw-chapter ${params.focus === 'part-6' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۶"
              title="میز و کشوی کامپیوتر"
              src="./illustrations/ram_workbench.jpg?v=2"
              alt="مقایسه میز کار نورانی رم در جلوی دست و کشوهای گاوصندوق دائمی اس‌اس‌دی در عقب"
              caption="میز برای کار الان است. قفسه برای چیزهایی است که بعداً لازم داری."
            >
              وقتی نقاشی می‌کشی، مدادهایت روی میز هستند. وقتی کارت تمام می‌شود، نقاشی را در کشو می‌گذاری. کامپیوتر هم یک جای کار به نام «رَم» و یک جای نگهداری به نام «اس‌اس‌دی» دارد.
            </ChapterOpening>
            <p>پارسا یک نقاشی ذخیره‌شده را باز می‌کند و یک خورشید به آن می‌کشد. برنامه برای کشیدن خورشید از رَم کمک می‌گیرد. وقتی «ذخیره» را می‌زند، نقاشی تازه در اس‌اس‌دی هم نوشته می‌شود. اگر پیش از ذخیره برق قطع شود، ممکن است فردا نقاشی قبلی را ببیند، بدون خورشید!</p>


            <p>در آزمایش روی صفحه، یک برنامه‌ی دیگر باز کن. ببین روی میز رَم چقدر جا می‌گیرد. حالا برق را با دکمه‌ی داخل بازی قطع کن. میز خالی می‌شود، ولی چیزهایی که در قفسه‌ی اس‌اس‌دی ذخیره شده‌اند هنوز آنجا هستند.</p>
            <PartPhotos items={['ram', 'ssd', 'drive']} />
            <MemoryRaceLab />

            <div className="pw-subsection">
              <h3>رَم و اس‌اس‌دی را پیدا کن</h3>
              <p>تا بازی باز است، رم چیزهایی را که بازی لازم دارد نگه می‌دارد. وقتی بازی را ذخیره می‌کنی، نتیجه در اس‌اس‌دی می‌ماند؛ حتی اگر کامپیوتر را خاموش کنی.</p>
              <BunnyGame lesson="memory" />

              <HardwareActivity
                id="activity-ram"
                badge="حافظه"
                title="دو تکه رَم"
                subtitle="نمای چهارم را بزن تا جای رم را ببینی."
                initialViewMode="isolated"
                initialPartId="ram"
                showSubExplodeToggle={true}
                subExplodeLabel="جدا کردنِ دو شاخهٔ ۱۶ گیگابایتیِ رم"
                showPartViews={true}
                theme={theme}
              />

              <HardwareActivity
                id="activity-ssd"
                badge="حافظه"
                title="اس‌اس‌دی"
                subtitle="ببین نقاشی‌های ذخیره‌شده‌ات کجا می‌مانند."
                initialViewMode="isolated"
                initialPartId="ssd"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ پیچ‌های نگهدارندهٔ SSD"
                showPartViews={true}
                theme={theme}
              />
            </div>

            <NextChapterBridge
              nextId="part-7"
              label="نقاشی با پیکسل"
              question="چه کسی رنگ‌های بازی را می‌سازد؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 7: GPU (RTX 5060 Ti), Parallelism, RGB Pixels & FPS
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-7"
          className={`pw-chapter ${params.focus === 'part-7' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۷"
              title="نقاش کوچک کامپیوتر"
              src="./illustrations/gpu_pixels.jpg?v=2"
              alt="مقایسه بازی ساده Pong در تلویزیون قدیمی با دنیای سه‌بعدی رنگارنگ ساخته شده توسط کارت گرافیک RTX"
              caption="کارت گرافیک با نقطه‌های رنگی یک دنیای بازی می‌سازد."
            >
              از نزدیک به صفحه نگاه کن. هر تصویر از نقطه‌های ریز رنگی ساخته شده است. اسم هر نقطه «پیکسل» است. کارت گرافیک رنگ این نقطه‌ها را حساب می‌کند.
            </ChapterOpening>
            <p>روی کاغذ شطرنجی می‌توانی با چند خانه‌ی قرمز یک قلب بکشی. از دور، خانه‌ها کنار هم یک قلب دیده می‌شوند. صفحه‌ی کامپیوتر هم کلی خانه‌ی ریز دارد. برای اینکه آن قلب در بازی به سمت راست برود، رنگ خانه‌های قبلی و خانه‌های کناری عوض می‌شود.</p>
            <PartPhotos items={['gpu', 'monitor', 'pixel']} />
            <BunnyGame lesson="pixels" />


            <p>در مسابقه‌ی نقاشی، به دو بوم نگاه کن. فرض کن یک گروه مدادرنگی دارد و هر نفر گوشه‌ای از کاغذ را رنگ می‌کند. کارت گرافیک هم می‌تواند روی بخش‌های زیادی از تصویر هم‌زمان کار کند. این کمک می‌کند تصویر بعدی بازی زود آماده شود.</p>
            <PainterGame />
            <GpuPixelCanvasLab />

            <div className="pw-subsection">
              <h3>دو فن زیر ذره‌بین</h3>
              <p>کارت گرافیک موقع کشیدن تصویر گرم می‌شود. روی مدلش دو فن پیدا کن. یادت هست فن چه کمکی می‌کند؟</p>

              <HardwareActivity
                id="activity-gpu"
                badge="مدل سه‌بعدی"
                title="کارت گرافیک"
                subtitle="لایه‌ها را باز کن تا فن‌ها را بهتر ببینی."
                initialViewMode="isolated"
                initialPartId="gpu"
                initialSubExplode={true}
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۵ لایهٔ کارت گرافیک"
                showPartViews={true}
                theme={theme}
              />

              <p>در تصویر ذره‌بین، هر نقطه را از نزدیک ببین. برای ساختن رنگ آن، سه نور ریز قرمز، سبز و آبی با شدت‌های گوناگون روشن می‌شوند. در بخش رنگ‌ها، آبی را کم کن و قرمز و سبز را زیاد کن. حالا می‌دانی صفحه چطور یک نقطه‌ی زرد نشان می‌دهد.</p>
              <ExpandableImage
                src="./illustrations/concept_monitor_pixels.jpg?v=2"
                alt="ذره‌بین روی صفحه مانیتور که شبکه زیرپیکسل‌های قرمز، سبز و آبی RGB را نشان می‌دهد"
                caption="زیر ذره‌بین، نورهای ریز قرمز، سبز و آبی را می‌بینی."
              />
            </div>

            <NextChapterBridge
              nextId="part-8"
              label="برق کامپیوتر"
              question="برق چطور به قطعه‌ها می‌رسد؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 8: PSU (ASRock PRO-850B 850W) & Internal Cables
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-8"
          className={`pw-chapter ${params.focus === 'part-8' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۸"
              title="برق از کجا می‌آید؟"
              src="./illustrations/concept_psu_powerhouse.jpg"
              alt="مقطع داخلی پاور ۸۵۰ وات با ورود برق ۲۲۰ ولت، سیم‌پیچ مسی، دو ترانسفورماتور زرد، هیت‌سینک، فن ۱۲۰ میلی‌متری بالا و خروج جریان‌های ۱۲ و ۵ و ۳.۳ ولت"
              caption="این تصویر نقاشیِ درون پاور است. پنکه‌اش را پیدا کن."
            >
              قطعه‌ها برای کار کردن برق می‌خواهند. جعبه‌ای به نام «پاور» برق پریز را برایشان آماده می‌کند. سیم‌ها برق را به هر قطعه می‌رسانند.
            </ChapterOpening>
            <p>به ماشین اسباب‌بازی فکر کن که با دو باتری کوچک راه می‌افتد. وسایل مختلف به برق یکسان نیاز ندارند. قطعه‌های کامپیوتر هم هر کدام برق مناسبی می‌خواهند. پاور برق پریز را به چند اندازه‌ی مناسب تبدیل می‌کند. بعد هر قطعه از راه سیم خودش برق می‌گیرد.</p>
            <PartPhotos items={['psu', 'transformer', 'capacitor']} />
            <BatteryCar />


            <div className="pw-subsection">
              <h3>نگاهی به درون پاور</h3>
              <p>پاور واقعی را هرگز باز نکن. حتی وقتی از پریز جداست، داخلش می‌تواند برق خطرناک داشته باشد. در مدل روی صفحه می‌توانی با خیال راحت داخلش را ببینی.</p>
              <PartPhotos items={['atx', 'eps', 'sata', 'extpower']} />
              <p>حالا در مدل مجازی، سیم پهن مادربرد را پیدا کن. یک سرش به پاور می‌رسد و سر دیگرش برق را به مادربرد می‌دهد. سیم نمایشگر کار دیگری دارد. خبر می‌برد که کدام تصویر روی صفحه دیده شود. پس وقتی سیمی می‌بینی، خوب است بپرسی «این یکی چه چیزی می‌رساند؟»</p>

              <HardwareActivity
                id="activity-psu"
                badge="مدل سه‌بعدی"
                title="پاور"
                subtitle="فن را در مدل پیدا کن."
                initialViewMode="isolated"
                initialPartId="psu"
                initialSubExplode={true}
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۴ طبقهٔ پاور"
                showPartViews={true}
                theme={theme}
              />

              <HardwareActivity
                id="activity-cables"
                badge="مدل سه‌بعدی"
                title="سیم‌های داخل کیس"
                subtitle="دو سر هر سیم را پیدا کن."
                initialViewMode="isolated"
                initialPartId="cables"
                showSubExplodeToggle={true}
                subExplodeLabel="جدا کردنِ سرسوکت‌های کابل‌ها"
                showPartViews={true}
                theme={theme}
              />
            </div>

            <NextChapterBridge
              nextId="part-9"
              label="ماوس، صدا و اینترنت"
              question="ماوس از کجا می‌فهمد دستت تکان خورده است؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 9: Beyond the Case — Keyboard, Mouse, Monitor, Sound & Internet
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-9"
          className={`pw-chapter ${params.focus === 'part-9' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۰۹"
              title="از ماوس تا هدفون"
              src="./illustrations/concept_mouse_keyboard_inside.jpg"
              alt="مقطع ماکرو از فنرها و شبکه سیم‌های زیر دکمه‌های کیبورد در کنار دوربین نوری قرمز زیر ماوس روی پد"
              caption="زیر ماوس را ببین. چشم کوچک آن رو به میز است."
            >
              پارسا با ماوس نقاشی می‌کشد و با هدفون آهنگ می‌شنود. هر کدام از این وسایل چطور به کامپیوتر کمک می‌کند؟
            </ChapterOpening>

            {/* 9.1 Inside Keyboard & Optical Mouse */}
            <div className="pw-subsection">
              <h3>زیر دکمه‌ها چه خبر است؟</h3>
              <p>وقتی یک دکمه را می‌زنی، کیبورد پیامی می‌فرستد. از روی آن پیام، کامپیوتر می‌فهمد کدام دکمه را زده‌ای. مثلاً در برنامه‌ی نوشتن، با زدن یک کلید حرف «ب» روی صفحه می‌آید. همان کلید در یک بازی می‌تواند کوله‌پشتی خرگوش را باز کند. کیبورد همان خبر را می‌دهد و هر برنامه قانون خودش را دنبال می‌کند.</p>
              <PartPhotos items={['keyboard', 'keyboardSwitch']} />
              <BunnyGame lesson="keys" />
              <p>زیر ماوس یک چشم کوچک هست. از میز پشت سر هم عکس می‌گیرد. از فرق بین عکس‌ها می‌فهمد دستت به کدام طرف رفته است. یک خال سیاه روی میز را تصور کن. وقتی ماوس به راست می‌رود، خال در عکس بعدی کمی به چپ افتاده است. ماوس با دیدن همین فرق‌های کوچک، حرکت دستت را گزارش می‌کند و نشانه روی صفحه جابه‌جا می‌شود.</p>
              <PartPhotos items={['keyfront', 'mouse']} />
              <MouseGame />

            </div>

            {/* 9.2 Rear Ports Map + 3D Explorer + Interactive Wiring Mission */}
            <div className="pw-subsection">
              <h3>هر سیم کجا می‌رود؟</h3>
              <PartPhotos items={['panel', 'usb', 'hdmi', 'dp', 'audio', 'ethernet']} />
              <p>در تصویر، سیم ماوس را با انگشت دنبال کن. سرِ سیم به کدام جای کیس رسیده است؟</p>
              <p>جایی که سر سیم داخلش می‌رود «درگاه» نام دارد. در بازی زیر، اول سیم نمایشگر را انتخاب کن. دنبال جایی روی کارت گرافیک بگرد که شکلش به سر سیم بخورد. بعد سیم ماوس را پیدا کن. این بار پیام از دست پارسا به کامپیوتر می‌رود.</p>

              <ExpandableImage
                src="./illustrations/concept_peripherals_ports.jpg?v=2"
                alt="نقشه اتصال کابل‌های کیبورد و ماوس به پورت USB مادربرد و کابل مانیتور به پورت افقی کارت گرافیک در پشت کیس"
                caption="در این کامپیوتر، سیم نمایشگر به کارت گرافیک می‌رسد."
              />

              <HardwareActivity
                id="activity-rear-ports"
                badge="مدل سه‌بعدی"
                title="پشت کیس"
                subtitle="روی ذره‌بین بزن تا جای هر سیم را ببینی."
                initialViewMode="assembled"
                initialPartId="case"
                initialCamera={{
                  pos: [-0.46, 0.25, 0.14],
                  target: [-0.15, 0.22, -0.03],
                }}
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
              />

              <CableWorkbenchMission
                missionSolved={progress.missions.includes('mission-cable-workbench')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            {/* 9.3 Where Sound Comes From + REAL Web Audio Synthesizer */}
            <div className="pw-subsection">
              <h3 id="parsa-sound-picture">صدا چطور به گوش تو می‌رسد؟</h3>
              <PartPhotos items={['headphones', 'mic', 'speaker', 'dac']} />
              <p>داخل هدفون یک صفحه‌ی نازک هست. با رسیدن پیام برقی، این صفحه می‌لرزد. هوای کنارش هم می‌لرزد و تو صدا را می‌شنوی.</p>
              <p>دستت را آرام روی گلویت بگذار و بگو «آآآ». لرزش را حس می‌کنی؟ در هدفون هم چیزی باید بلرزد تا صدا درست شود. در بازی صدا، دو نت مختلف را امتحان کن. برای نت زیرتر، لرزش‌ها تندترند و شکل موج روی صفحه فشرده‌تر دیده می‌شود.</p>

              <ExpandableImage
                src="./illustrations/parsa-sound-workshop.jpg"
                alt="پارسا با پیراهن مشکی و زرد کنار هدفون نشسته است. موج‌های صدا از صفحه‌ی هدفون به گوش او می‌رسند."
                caption="لرزش از هدفون به هوا و از هوا به گوش تو می‌رسد."
              />

              <SoundWaveSynthesizer />
            </div>

            {/* 9.4 How PC Connects to the Internet + Live Packet Lab */}
            <div className="pw-subsection">
              <h3>سفر یک «سلام»</h3>
              <p>وقتی دو دستگاه می‌توانند برای هم پیام بفرستند، یک شبکه داریم. پارسا و دوستش می‌توانند در خانه به یک وای‌فای وصل شوند و با هم خرگوش‌بازی کنند. وقتی خرگوش پارسا می‌پرد، خبر پرش تا دستگاه دوستش می‌رود. برای این بازیِ محلی، خبر از خانه بیرون نمی‌رود.</p>
              <p>حالا اگر دوستش در شهر دیگری باشد چه؟ اینترنت شبکه‌ها را به هم وصل می‌کند. قدم اولِ پیام از گوشی پارسا شاید با وای‌فای تا روتر خانه باشد، یا با موج رادیویی تا دکل موبایل. از آنجا شاید پیام با نور در کابل فیبر تا شهر دوستش برود. در جایی دور از شهر هم یک آنتن می‌تواند پیام را به ماهواره بفرستد تا از آسمان به یک ایستگاه زمینی برسد.</p>
              <p>یک عکس بزرگ را چطور می‌فرستیم؟ در بازیِ پاکت‌ها، تکه‌های عکس را بفرست و ببین چطور دوباره کنار هم می‌نشینند. دستگاه‌ها هم می‌توانند داده را به تکه‌های کوچک‌تری به نام «بسته» تقسیم کنند.</p>
              <EnvelopeGame />

              <p>این بار یک «سلام» از خودت بنویس. اول در «نزدیک من» آن را با بلوتوث بفرست. بعد «وصل شدن به اینترنت» و «اینترنت ماهواره‌ای» را انتخاب کن. همان سلام را دوباره بفرست. این بار از چه جاهایی می‌گذرد؟</p>
              <InternetPacketLab />

              <ExpandableImage
                src="./illustrations/concept_internet_journey.jpg?v=2"
                alt="نقاشی یکی از مسیرهای اینترنت که دو ساحل را با کابل فیبر نوری در کف دریا به هم وصل می‌کند."
                caption="در این سفر بین دو ساحل، پیام به شکل نور در رشته‌های شیشه‌ایِ داخل کابل زیر دریا حرکت می‌کند."
              />
            </div>

            <NextChapterBridge
              nextId="part-10"
              label="کارآگاه کامپیوتر"
              question="می‌توانی از روی نشانه‌ها مشکل کامپیوتر را پیدا کنی؟"
              onJump={scrollToChapter}
            />
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            PART 10: Doctor PC Capstone & Earned Engineer Certificate
           ══════════════════════════════════════════════════════════════════ */}
        <section
          id="part-10"
          className={`pw-chapter ${params.focus === 'part-10' ? 'is-focused' : ''}`}
        >
          <div className="pw-chapter-inner">
            <ChapterOpening
              number="۱۰"
              title="پارسا، کارآگاه کامپیوتر"
              src="./illustrations/parsa-detective.webp"
              alt="پارسا سیم هدفون را تا فیشِ روی میز دنبال می‌کند."
              caption="با چشم، سیم را دنبال کن. سرِ آن کجاست؟"
            >
              کارآگاه پیش از حدس زدن، دنبال سرنخ می‌گردد. فرض کن پارسا آهنگی گذاشته ولی صدایی نمی‌شنود. آیا نوار آهنگ روی صفحه جلو می‌رود؟ اگر جلو می‌رود، برنامه هنوز کار می‌کند. حالا می‌شود سراغ صدای برنامه و هدفون رفت.
            </ChapterOpening>
            <SoundDetective />
            <p>در هر پرونده اول بگو چه چیزی کار می‌کند و چه چیزی کار نمی‌کند. بعد از بین جواب‌ها یکی را انتخاب کن. توضیحش را بخوان و ببین با کدام سرنخ جور درمی‌آید. می‌توانی مثل یک کارآگاه بگویی «من این را حدس زدم، چون…»؟</p>
            <DoctorPcCapstone
              solvedMissions={progress.missions}
              onMissionComplete={markMissionComplete}
            />
          </div>
        </section>

        <footer className="pw-footer">
          <div className="pw-chapter-inner">
            <p>کارگاه کامپیوتر پارسا</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

function useMemoParams() {
  if (typeof window === 'undefined') {
    return {
      theme: '',
      explode: false,
      socket: false,
      playground: false,
      section: '',
      focus: '',
    };
  }
  const sp = new URLSearchParams(window.location.search);
  return {
    theme: sp.get('theme') || '',
    explode: sp.get('explode') === '1',
    socket: sp.get('socket') === '1',
    playground: sp.get('playground') === '1',
    section: sp.get('section') || '',
    focus: CHAPTERS.find(chapter => chapter.id === sp.get('focus'))?.id || '',
  };
}
