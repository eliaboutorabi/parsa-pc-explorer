import React, { useState, useEffect, useCallback } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  Search,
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
import PCScene3D from './components/PCScene3D';
import ExpandableImage from './components/ExpandableImage';
import SearchModal from './components/SearchModal';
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [playgroundOpen, setPlaygroundOpen] = useState(params.playground);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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

  // Global Cmd+K / Ctrl+K Search Shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll-spy + Progress persistence
  useEffect(() => {
    if (window.innerWidth < 1080) {
      setSidebarOpen(false);
    }

    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const frac =
        docHeight > 0
          ? Math.min(1, Math.max(0, window.scrollY / docHeight))
          : 0;
      setScrollFraction(frac);

      const offset = window.innerHeight * 0.28;
      let current = 'hero';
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
    onScroll();

    const targetId = params.section || window.location.hash.replace('#', '');
    if (targetId) {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 58;
        window.scrollTo({ top, behavior: 'instant' });
      }
    }

    return () => window.removeEventListener('scroll', onScroll);
  }, [params.section]);

  const scrollToChapter = useCallback((id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    if (window.innerWidth < 1080) {
      setSidebarOpen(false);
    }
  }, []);

  const openPartInPlayground = (partId) => {
    setPgPartId(partId);
    setPgViewMode('isolated');
    setPgSubExplode(false);
    setCheatSheetOpen(false);
    setPlaygroundOpen(true);
  };

  const missionsCount = progress.missions.length;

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

        {/* Continuous Thread Rail with Chapter Dots & Solved Mission Rhomboids */}
        <div className="pw-thread-rail" aria-label="نوار پیشرفت مطالعه و ماموریت‌ها">
          <div className="pw-thread-track">
            <div
              className="pw-thread-fill"
              style={{ width: `${Math.round(scrollFraction * 100)}%` }}
            />
            <div className="pw-thread-nodes">
              {CHAPTERS.map((ch) => {
                const isActive = activeSection === ch.id;
                const isVisited = progress.visited.includes(ch.id);
                const hasMission = Boolean(ch.missionId);
                const isMissionDone =
                  hasMission && progress.missions.includes(ch.missionId);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={`pw-thread-node ${isActive ? 'is-active' : ''} ${isVisited ? 'is-visited' : ''} ${hasMission ? 'has-mission' : ''} ${isMissionDone ? 'is-mission-done' : ''}`}
                    onClick={() => scrollToChapter(ch.id)}
                    title={
                      hasMission
                        ? `${ch.navLabel} — ${isMissionDone ? 'ماموریت حل شد' : 'دارای ماموریت عملی'}`
                        : ch.navLabel
                    }
                    aria-label={ch.navLabel}
                  />
                );
              })}
            </div>
          </div>
          <span className="pw-rail-stat pw-tabular" title="ماموریت‌های عملی حل‌شده">
            {missionsCount}/{MISSIONS.length} ماموریت
          </span>
        </div>

        <div className="pw-header-left">
          <button
            type="button"
            className="pw-hdr-btn"
            onClick={() => setSearchOpen(true)}
            title="جستجو در مفاهیم و فرهنگ واژگان (⌘K)"
          >
            <Search size={14} aria-hidden="true" />
            <span className="pw-hdr-btn-lbl">جستجو</span>
            <kbd className="pw-hdr-kbd" dir="ltr">⌘K</kbd>
          </button>

          <button
            type="button"
            className={`pw-hdr-btn is-playground ${playgroundOpen ? 'is-active' : ''}`}
            onClick={() => {
              setPlaygroundOpen((v) => !v);
              setCheatSheetOpen(false);
            }}
          >
            <Box size={14} aria-hidden="true" />
            <span className="pw-hdr-btn-lbl">میزِ سه‌بعدیِ آزاد</span>
          </button>

          <button
            type="button"
            className={`pw-hdr-btn is-cheatsheet ${cheatSheetOpen ? 'is-active' : ''}`}
            onClick={() => {
              setCheatSheetOpen((v) => !v);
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
        className={`pw-sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="فهرست فصل‌های کتاب"
      >
        <div className="pw-sidebar-inner">
          {sidebarOpen && (
            <div className="pw-sidebar-head">
              <span>فهرستِ سفر</span>
              <span className="pw-tabular">
                {Math.round(scrollFraction * 100)}٪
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
                پرشِ سریع به هر قطعه در میزِ سه‌بعدی
              </div>
              <div className="pw-sidebar-parts-grid">
                {PC_PARTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pw-part-mini-pill"
                    onClick={() => openPartInPlayground(p.id)}
                  >
                    <span
                      className="pw-part-dot"
                      style={{ backgroundColor: p.tone }}
                    />
                    <span>{p.shortName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Slide-Out Free 3D Hardware Playground Drawer ──────────────────── */}
      {playgroundOpen && (
        <aside className="pw-side-panel" aria-label="میز سه‌بعدی آزاد">
          <div className="pw-side-panel-hdr">
            <div>
              <strong>میزِ سه‌بعدیِ آزاد — ۴۶۸ قطعه</strong>
              <span>بچرخان، منفجر کن یا هر قطعه را تک‌تک باز کن</span>
            </div>
            <button
              type="button"
              className="pw-icon-btn"
              onClick={() => setPlaygroundOpen(false)}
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

            <div className="pw-pg-part-strip">
              {PC_PARTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`pw-pill-btn ${
                    pgViewMode === 'isolated' && pgPartId === p.id
                      ? 'is-active'
                      : ''
                  }`}
                  onClick={() => {
                    setPgPartId(p.id);
                    setPgViewMode('isolated');
                  }}
                >
                  {p.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="pw-side-panel-stage">
            <PCScene3D
              selectedPartId={pgPartId}
              onSelectPart={(id) => {
                setPgPartId(id);
                setPgViewMode('isolated');
              }}
              exploded={pgExplode > 0.85}
              explodeAmount={pgExplode}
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
        <aside className="pw-cheatsheet-panel" aria-label="شناسنامه ۱۰ قطعه">
          <div className="pw-side-panel-hdr">
            <div>
              <strong>شناسنامهٔ سریعِ ۱۰ قطعهٔ کامپیوترِ پارسا</strong>
              <span>روی هر قطعه کلیک کن تا در میزِ سه‌بعدی باز شود</span>
            </div>
            <button
              type="button"
              className="pw-icon-btn"
              onClick={() => setCheatSheetOpen(false)}
              aria-label="بستن شناسنامه"
            >
              <X size={17} />
            </button>
          </div>
          <div className="pw-cheatsheet-list">
            {PC_PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                className="pw-cheatsheet-card"
                onClick={() => openPartInPlayground(part.id)}
              >
                <div className="pw-cs-top">
                  <span
                    className="pw-cs-badge"
                    style={{ backgroundColor: part.tone }}
                  >
                    {part.shortName}
                  </span>
                  <strong>{part.kidTitle}</strong>
                </div>
                <div className="pw-cs-model" dir="ltr">
                  {part.modelName}
                </div>
                <p>{part.whatItDoes}</p>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* ── Native <dialog> Concept Search Modal (Cmd/Ctrl+K) ─────────────── */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={scrollToChapter}
      />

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
        <section id="hero" className="pw-chapter pw-hero-section">
          <div className="pw-chapter-inner">
            <ExpandableImage
              src="./illustrations/hero_workshop.jpg"
              alt="کارگاهِ سخت‌افزارِ پارسا: کیسِ شیشه‌ایِ گیمینگ با درِ باز روی میزِ چوبی"
              caption="خوش آمدی به کارگاهِ مخفیِ کامپیوترِ خودت — روی هر تصویر در این کتاب کلیک کن تا با بزرگ‌نماییِ کامل ببینی."
              eager={true}
              hero={true}
            />

            <div className="pw-eyebrow">
              <span>کتابِ تعاملیِ سه‌بعدی و آزمایشگاهِ مهندسی برای پارسا</span>
              <span className="pw-eyebrow-sep">·</span>
              <span>۴۶۸ قطعهٔ واقعی · ۱۰ فصل · ۵ ماموریتِ عملی</span>
            </div>

            <h1 className="pw-hero-title">
              سفر به درونِ کامپیوترِ گیمینگِ پارسا
            </h1>

            <p className="pw-lead">
              روی میزِ اتاقت یک جعبهٔ سیاهِ فلزی با پنجرهٔ شیشه‌ای نشسته است. وقتی دکمهٔ بالای آن را فشار می‌دهی، سه فنِ نورانی به حرکت درمی‌آیند، نسیمِ خنکی از جلوی کیس به عقب می‌وزد و در چند ثانیه یک دنیای سه‌بعدیِ زنده روی مانیتور باز می‌شود.
            </p>
            <p>
              اما درونِ این جعبه واقعاً چه خبر است؟ چطور تکه‌ای شن (سیلیکون)، چند سیمِ مسی و جریانِ برق می‌توانند <strong>فکر کنند، ریاضی حل کنند، تصویرِ بازی بکشند، موسیقی بسازند و در ۵۰ هزارمِ ثانیه از زیرِ اقیانوس به آن‌سوی دنیا پیام بفرستند؟</strong>
            </p>
            <p>
              در اینجا ما مدلِ سه‌بعدیِ <strong>دقیقاً همان کامپیوترِ واقعیِ تو</strong> را با تک‌تکِ پیچ‌ها، لوله‌های مسی، سوکتِ ۱٬۷۰۰ پین، لایه‌های کارت گرافیک و ترانسفورماتورهای داخلِ پاورش ساخته‌ایم — و کنارش <strong>۸ آزمایشگاهِ زنده و ۵ ماموریتِ عملی</strong> گذاشته‌ایم تا نه با حفظ کردن، بلکه با <strong>ساختن و آزمایش کردن</strong> رازِ کامپیوترها را کشف کنی.
            </p>

            <HardwareActivity
              id="activity-hero-explode"
              badge="مدلِ سه‌بعدیِ زنده · ۴۶۸ قطعه"
              title="کامپیوترِ گیمینگِ پارسا — درِ شیشه‌ای را باز کن یا اسلایدرِ انفجار را بکش"
              subtitle="کلِ ۴۶۸ قطعه در ۶۵ زیرمجموعهٔ مستقل از هم جدا می‌شوند"
              initialViewMode="assembled"
              initialExplodeAmount={params.explode ? 1 : 0}
              initialSocketOpen={params.socket}
              initialDoorOpen={params.socket}
              showExplosionSlider={true}
              showCaseControls={true}
              theme={theme}
              eager={!params.focus}
            />

            <div className="pw-intro-accordions">
              <p className="pw-muted-note">
                کنجکاوی بدانی چطور با آزمایشگاه‌ها کار کنی یا مشخصاتِ دقیقِ قطعاتت چیست؟ هر کدام را خواستی باز کن:
              </p>

              <details className="pw-details">
                <summary>چطور با صحنه‌های سه‌بعدی و ماموریت‌های این کتاب کار کنم؟</summary>
                <div className="pw-details-body">
                  <div className="pw-flow-strip">
                    <div>
                      <strong>کشیدنِ ماوس</strong>
                      <span>چرخشِ آزاد ۳۶۰ درجه به هر زاویه</span>
                    </div>
                    <span className="pw-flow-arrow" aria-hidden="true">←</span>
                    <div>
                      <strong>اسکرول (چرخِ ماوس)</strong>
                      <span>زوم تا دیدنِ ریزترین پین‌ها و پیچ‌ها</span>
                    </div>
                    <span className="pw-flow-arrow" aria-hidden="true">←</span>
                    <div>
                      <strong>نمای پرتوِ ایکس (گزینهٔ ۴)</strong>
                      <span>پروازِ نرمِ قطعه به جای واقعی‌اش داخلِ کیسِ نیمه‌شفاف</span>
                    </div>
                  </div>
                  <p>
                    در طولِ فصل‌ها، <strong>۵ ماموریتِ عملی</strong> (با کادرِ آجری‌رنگ) منتظرِ تو هستند. هر ماموریتی را حل کنی، نشانش روی نوارِ بالای صفحه روشن می‌شود و در کارنامهٔ نهاییِ فصلِ ۱۰ ثبت می‌گردد!
                  </p>
                </div>
              </details>

              <details className="pw-details">
                <summary>شناسنامهٔ کاملِ ۱۰ قطعهٔ واقعیِ کامپیوترِ پارسا</summary>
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
              label="فصل ۱: چهار ستونِ کامپیوتر و الفبایِ ۰ و ۱"
              question="اولین سؤالِ بزرگ: اصلاً چه چیزی یک کامپیوتر را از پنکه یا تلویزیون جدا می‌کند، و «ورودی، پردازش، حافظه و خروجی» دقیقاً یعنی چه؟"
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
            <div className="pw-eyebrow">فصل ۰۱ · چهار ستونِ کامپیوتر و زبانِ برق</div>
            <h2 className="pw-chapter-title">
              کامپیوتر اصلاً چیست؟ از ورودی و پردازش تا الفبایِ ۰ و ۱
            </h2>
            <p className="pw-lead">
              لامپِ اتاقت فقط روشن می‌شود و پنکه فقط باد می‌زند. اما کامپیوترِ تو یک لحظه ماشینِ مسابقه‌ای شبیه‌سازی می‌کند، لحظهٔ بعد موسیقی پخش می‌کند و لحظهٔ بعد با دوستانت در آن‌سوی دنیا حرف می‌زند. رازِ این همه‌کاره‌بودن در <strong>چهار وظیفهٔ پایه‌ای</strong> است که هر کامپیوتری در دنیا انجام می‌دهد.
            </p>

            <div className="pw-subsection">
              <h3>۱.۱ معنیِ دقیقِ «ورودی»، «پردازش»، «حافظه» و «خروجی» چیست؟</h3>

              <ExpandableImage
                src="./illustrations/concept_ipmo_workshop.jpg"
                alt="چهار ایستگاه اصلی در کارگاه کامپیوتر: ورودی، پردازش، حافظه و خروجی"
                caption="کارگاهِ یک کامپیوتر: کیبورد و ماوس فرمان‌ها را می‌فرستند (ورودی) ← رباتِ سرآشپز با کمکِ میزِ کارِ شیشه‌ای (رم) و قفسهٔ کریستالی (اس‌اس‌دی) محاسبه می‌کند (پردازش و حافظه) ← تصویر روی مانیتور و موجِ صدا در هدفون ظاهر می‌شود (خروجی)."
              />

              <div className="pw-card-grid-2">
                <div className="pw-concept-card">
                  <span className="pw-concept-tag">۱. ورودی (Input)</span>
                  <h4>چشم‌ها و گوش‌های کامپیوتر به دنیای بیرون</h4>
                  <p>
                    کامپیوتر درونِ جعبهٔ فلزی‌اش نه چشم دارد و نه گوش. <strong>ورودی</strong> یعنی هر وسیله‌ای که خواسته‌های ما را از دنیای فیزیکی به پالس‌های برقی ترجمه می‌کند: فشار دادنِ کلیدِ <code dir="ltr">W</code> روی <strong>کیبورد</strong>، تکان دادنِ <strong>ماوس</strong>، حرف زدن در <strong>میکروفون</strong> یا فشار دادنِ دکمهٔ <strong>دستهٔ بازی</strong>.
                  </p>
                </div>

                <div className="pw-concept-card">
                  <span className="pw-concept-tag">۲. پردازش (Processing)</span>
                  <h4>آشپزخانهٔ فکر، حساب‌وکتاب و تصمیم‌گیری</h4>
                  <p>
                    فقط گرفتنِ ورودی کافی نیست! وقتی دکمهٔ پرش را می‌زنی، کامپیوتر باید بر اساسِ قوانینِ بازی حساب کند شخصیت چقدر بالا برود، جاذبه چطور او را پایین بکشد و سایه‌اش کجا بیفتد. به این <strong>تبدیلِ داده‌های خام به تصمیم و پاسخِ جدید</strong>، «پردازش» می‌گویند — کارِ اصلیِ <strong>CPU</strong> و <strong>GPU</strong>!
                  </p>
                </div>

                <div className="pw-concept-card">
                  <span className="pw-concept-tag">۳. حافظه (Memory)</span>
                  <h4>میزِ کارِ سریع و گاوصندوقِ همیشگی</h4>
                  <p>
                    اگر وسطِ جمع زدنِ دو عدد، عددِ اول را فراموش کنی، هرگز به جواب نمی‌رسی! <strong>حافظه</strong> یعنی جایی که کامپیوتر اطلاعات را نگه می‌دارد: <strong>رم (RAM)</strong> میزِ کارِ موقت و فوق‌سریعِ همین لحظه است، و <strong>اس‌اس‌دی (SSD)</strong> کتابخانهٔ دائمیِ فایل‌ها و بازی‌هایت حتی در نبودِ برق!
                  </p>
                </div>

                <div className="pw-concept-card">
                  <span className="pw-concept-tag">۴. خروجی (Output)</span>
                  <h4>زبانِ کامپیوتر برای حرف زدن با حواسِ ما</h4>
                  <p>
                    انسان نمی‌تواند میلیاردها پالسِ برقی را بخواند! <strong>خروجی</strong> یعنی ترجمهٔ دوبارهٔ نتیجهٔ محاسبات به چیزی که چشم و گوشمان درک می‌کند: میلیون‌ها پیکسلِ رنگی روی <strong>مانیتور</strong>، موج‌های صوتی در <strong>هدفون و اسپیکر</strong>، یا لرزشِ دستهٔ بازی در دستت.
                  </p>
                </div>
              </div>
            </div>

            <div className="pw-subsection">
              <h3>۱.۲ الفبایِ مخفیِ برق: چطور همه‌چیز فقط با ۰ و ۱ نوشته می‌شود؟</h3>
              <p>
                درونِ سیم‌های کامپیوتر فارسی یا انگلیسی جریان ندارد؛ فقط <strong>برق</strong> حرکت می‌کند. و برق در هر سیم فقط دو وضعیتِ ساده و مطمئن دارد: یا <strong>جریان قطع است (۰ ولت = <code dir="ltr">0</code>)</strong> یا <strong>جریان وصل است (۵ ولت = <code dir="ltr">1</code>)</strong>!
              </p>
              <p>
                به هر یک کلیدِ برق یک <strong>بیت (Bit)</strong> و به ۸ کلیدِ کنارِ هم یک <strong>بایت (Byte)</strong> می‌گویند. جادوی بزرگ اینجاست: بسته به اینکه برنامه چطور به آن ۸ صفر و یک نگاه کند، همان یک بایت می‌تواند یک <strong>عدد</strong> باشد، یک <strong>حرف از نامت</strong> باشد، یا <strong>یک ردیف از پیکسل‌های یک سفینهٔ فضایی</strong>! همین الان در آزمایشگاهِ زیر امتحانش کن:
              </p>

              <BinaryPixelStudio
                missionSolved={progress.missions.includes('mission-binary-lock')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            <div className="pw-subsection">
              <h3>۱.۳ هشتاد سال سفر در زمان: از چرتکه و غولِ ۳۰ تُنی تا تراشهٔ روی نوکِ انگشت</h3>
              <p>
                تا همین ۸۰ سال پیش، یک کلیدِ برق به اندازهٔ یک لامپِ حبابیِ شیشه‌ای بود! در سال ۱۹۴۶، کامپیوترِ افسانه‌ایِ <strong>ENIAC</strong> با ۱۸٬۰۰۰ لامپِ شیشه‌ای ساخته شد؛ ۳۰ تُن (هم‌وزنِ ۵ فیل!) وزن داشت و یک سالنِ کامل را پر می‌کرد. امروز <strong>چند میلیارد کلیدِ برقی (ترانزیستور)</strong> در تراشهٔ به اندازهٔ ناخنِ انگشتِ تو جا شده است.
              </p>

              <ExpandableImage
                src="./illustrations/concept_history_timeline.jpg"
                alt="چهار دوران تاریخ کامپیوتر: چرتکه و چرخ‌دنده، لامپ‌های خلأ ENIAC، دیسک یک‌تنی ۱۹۵۶ و تراشه و کارت گرافیک مدرن"
                caption="چهار عصرِ شگفت‌انگیز: ۱) چرتکه و چرخ‌دنده‌های برنجی ← ۲) کابینتِ لامپ‌های خلأ ENIAC و پروانه‌ای که اولین «باگ» شد ← ۳) حافظهٔ یک‌تُنیِ سال ۱۹۵۶ ← ۴) تراشهٔ سیلیکونی و کارت گرافیکِ امروزی!"
              />

              <Callout type="history" title="داستانِ واقعیِ کلمهٔ «باگ (Bug)» در کامپیوتر">
                در سال ۱۹۴۷، مهندسان دیدند کامپیوترِ غول‌پیکرشان جوابِ اشتباه می‌دهد. وقتی درِ دستگاه را باز کردند، یک <strong>پروانهٔ واقعی (Bug)</strong> لای یکی از کلیدهای برقی گیر کرده بود! خانم «گریس هاپر» آن پروانه را با چسبِ نواری در دفترچهٔ گزارش چسباند و از آن روز به هر خطا در برنامه‌ها و بازی‌ها «باگ» می‌گویند.
              </Callout>
            </div>

            <NextChapterBridge
              nextId="part-2"
              label="فصل ۲: چطور کلیدهای برق «فکر» و «جمع» می‌کنند؟"
              question="حالا می‌دانیم چطور عدد و عکس را با ۰ و ۱ بنویسیم. اما بزرگ‌ترین معما اینجاست: چند کلیدِ برقیِ بی‌جان چطور واقعاً تصمیم می‌گیرند و عددها را با هم جمع می‌زنند؟"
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
            <div className="pw-eyebrow">فصل ۰۲ · رازِ هوشمندیِ سیلیکون</div>
            <h2 className="pw-chapter-title">
              از ترانزیستور تا ریاضی: چطور کلیدهای برق تصمیم می‌گیرند و جمع می‌زنند؟
            </h2>
            <p className="pw-lead">
              بسیاری از کتاب‌ها فقط می‌گویند «پردازنده با صفر و یک فکر می‌کند» و رد می‌شوند! اما تو قرار است مثلِ یک مهندسِ واقعی، دقیقاً با چشمِ خودت ببینی چطور دو کلیدِ سادهٔ برق تبدیل به ماشینِ حساب می‌شوند.
            </p>

            <div className="pw-subsection">
              <h3>۲.۱ ترانزیستور: کلیدی که خودش با برق باز و بسته می‌شود</h3>
              <p>
                کلیدِ چراغِ اتاقت را باید با انگشتت فشار دهی. اما <strong>ترانزیستور (Transistor)</strong> یک کلیدِ میکروسکوپی از جنسِ سیلیکون است که <strong>هیچ قطعهٔ متحرکی ندارد</strong> و با یک سیمِ کنترلیِ برقی باز و بسته می‌شود! همین باعث می‌شود بتوانیم خروجیِ یک کلید را به ورودیِ کلیدِ بعدی وصل کنیم و <strong>دروازه‌های منطقی (Logic Gates)</strong> بسازیم.
              </p>

              <ExpandableImage
                src="./illustrations/concept_transistor_gates.jpg"
                alt="مقطع ماکرو از یک تراشه سیلیکونی که در آن دو رودخانه برق طلایی در یک دروازه منطقی AND به هم می‌رسند"
                caption="درونِ تراشهٔ سیلیکونی: کلیدهای مسیِ میکروسکوپی (ترانزیستورها) جریانِ برق را به دروازه‌های منطقی می‌فرستند؛ وقتی هر دو مسیر در دروازهٔ AND روشن شوند، دروازه باز می‌شود و چراغِ خروجی را روشن می‌کند!"
              />

              <p>
                در آزمایشگاهِ زیر، اول با ۴ دروازهٔ منطقیِ اصلی (<code dir="ltr">AND</code>، <code dir="ltr">OR</code>، <code dir="ltr">XOR</code>، <code dir="ltr">NOT</code>) بازی کن و <strong>ماموریت ۲</strong> را حل کن؛ بعد روی تبِ <strong>«۲. جمع‌کنندهٔ واقعی»</strong> کلیک کن تا ببینی چطور فقط یک <code dir="ltr">XOR</code> و یک <code dir="ltr">AND</code> با هم <code dir="ltr">1 + 1 = 10</code> را حساب می‌کنند!
              </p>

              <LogicCpuLab
                initialMode="gates"
                missionSolved={progress.missions.includes('mission-logic-alarm')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            <NextChapterBridge
              nextId="part-3"
              label="فصل ۳: میزِ ۱۰ قطعه و شهرِ بزرگِ مادربرد"
              question="حالا که می‌دانی پشتِ صحنهٔ تمامِ تراشه‌ها از صفر و یک و دروازه‌های منطقی ساخته شده، وقتش رسیده تمامِ ۱۰ خانوادهٔ قطعاتِ کامپیوترِ خودت را روی میز بچینیم و شهرِ مادربرد را از نزدیک ببینیم!"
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
            <div className="pw-eyebrow">فصل ۰۳ · نقشهٔ شهر و بزرگراه‌های مسی</div>
            <h2 className="pw-chapter-title">
              میزِ کالبدشکافی (۱۰ قطعه) و شهرِ بزرگِ مادربرد
            </h2>
            <p className="pw-lead">
              مهندسانِ فضاپیما قبل از ساختنِ یک ماشینِ پیچیده، همهٔ قطعاتش را منظم کنارِ هم روی یک میز می‌چینند (به این کار <strong>Knolling</strong> می‌گویند). اینجا کلِ ۴۶۸ قطعهٔ کامپیوترِ تو در ۱۰ خانواده روی میز چیده شده‌اند — روی هر کدام کلیک کن تا زیرِ ذره‌بین بیاید!
            </p>

            <HardwareActivity
              id="activity-grid-10"
              badge="چیدمانِ نمایشگاهی · ۱۰ خانواده"
              title="میزِ کالبدشکافیِ قطعاتِ کامپیوترِ پارسا"
              subtitle="روی هر قطعه یا برچسبش کلیک کن تا از نزدیک بررسی‌اش کنی"
              initialViewMode="grid"
              showSubExplodeToggle={true}
              showPartViews={true}
              theme={theme}
              eager={params.focus === 'part-3'}
            />

            <div className="pw-subsection">
              <h3>۳.۱ مادربرد (GIGABYTE H610M K DDR4): زمینِ شهرِ کامپیوتر</h3>
              <p>
                قطعاتِ کامپیوتر به تنهایی نمی‌توانند با هم حرف بزنند؛ آن‌ها به زمینی نیاز دارند که رویش بنشینند و هزاران بزرگراهِ مسی پیام‌هایشان را با سرعتِ نزدیک به نور میانشان ببرد. این زمینِ هوشمند، <strong>مادربرد (Motherboard)</strong> است.
              </p>

              <ExpandableImage
                src="./illustrations/motherboard_city.jpg?v=2"
                alt="مادربرد به شکل یک شهر شبانه با بزرگراه‌های مسی نورانی و گنبد مرکزی پردازنده"
                caption="مادربرد مثلِ نقشهٔ یک شهرِ مدرن است: در مرکز گنبدِ پردازنده (CPU) قرار دارد، کنارش برج‌های حافظهٔ رم، پایین‌تر شاهراهِ کارت گرافیک و دورتادورش هزاران جادهٔ مسیِ چاپ‌شده!"
              />

              <div className="pw-card-grid-2">
                <div className="pw-concept-card">
                  <span className="pw-concept-tag">سوکت LGA 1700</span>
                  <h4>تختِ پادشاهی با ۱٬۷۰۰ فنرِ طلایی</h4>
                  <p>
                    در بالای مرکزِ مادربرد، یک اهرمِ فولادی قرار دارد که پردازندهٔ Intel Core i5-12400F را با فشارِ کاملاً دقیق روی ۱٬۷۰۰ پایهٔ فنریِ طلایی قفل می‌کند.
                  </p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag">شیارِ PCIe x16</span>
                  <h4>بزرگراهِ ۱۶ باندهٔ کارت گرافیک</h4>
                  <p>
                    شیارِ افقیِ بلندِ وسطِ مادربرد که کارت گرافیکِ RTX 5060 Ti در آن می‌نشیند و در هر ثانیه ده‌ها گیگابایت دادهٔ سه‌بعدی جابه‌جا می‌کند.
                  </p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag">چیپ‌ست Intel H610</span>
                  <h4>پلیسِ راهنماییِ ترافیکِ پورت‌ها</h4>
                  <p>
                    زیرِ هیت‌سینکِ نقره‌ایِ پایین-راست نشسته و ترافیکِ تمامِ پورت‌های USB، حافظهٔ SATA، صدا و شبکه را منظم می‌کند.
                  </p>
                </div>
                <div className="pw-concept-card">
                  <span className="pw-concept-tag">باتریِ سکه‌ایِ CR2032</span>
                  <h4>نگهبانِ زمان در خاموشی</h4>
                  <p>
                    یک باتریِ ۳ ولتیِ سکه‌ای که حتی وقتی دوشاخهٔ کامپیوتر از دیوار کشیده شده، ساعت و تاریخِ مادربرد را تا ۵ سال بیدار نگه می‌دارد.
                  </p>
                </div>
              </div>

              <HardwareActivity
                id="activity-motherboard"
                badge="کالبدشکافیِ مادربرد"
                title="مادربردِ GIGABYTE H610M K DDR4"
                subtitle="روی ۶ دکمهٔ «ذره‌بینِ جزئیات» کلیک کن یا گزینهٔ ۴ (پرتوِ ایکس) را بزن تا جایش را داخلِ کیس ببینی"
                initialViewMode="isolated"
                initialPartId="motherboard"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ اهرمِ سوکت و لایه‌های مادربرد"
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
                eager={params.focus === 'part-3'}
              />
            </div>

            <NextChapterBridge
              nextId="part-4"
              label="فصل ۴: پردازنده (CPU) و چرخهٔ زندهٔ اجرا"
              question="حالا که شهرِ مادربرد را گشتیم، بیایید برویم زیرِ آن کلاهکِ نقره‌ای و ببینیم ۶ هستهٔ Intel Core i5-12400F چطور ۴.۴ میلیارد بار در ثانیه برنامه اجرا می‌کنند!"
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
            <div className="pw-eyebrow">فصل ۰۴ · مغزِ متفکر و فرماندهٔ ۶ هسته‌ای</div>
            <h2 className="pw-chapter-title">
              پردازنده (Intel Core i5-12400F): ۶ فرمانده روی ۱٬۷۰۰ پایهٔ طلا
            </h2>
            <p className="pw-lead">
              در قلبِ مادربرد، قطعه‌ای مربعی به اندازهٔ یک بیسکویتِ کوچک نشسته است که نامش <strong>CPU</strong> (واحدِ پردازشِ مرکزی) است. زیرِ آن کلاهکِ زرهیِ نقره‌ای (IHS)، یک تراشهٔ بلورین با <strong>۶ هستهٔ مستقل (6 Cores)</strong> و یک تپش‌سنجِ مرکزی با سرعتِ <strong>۴.۴ گیگاهرتز</strong> می‌تپد.
            </p>

            <ExpandableImage
              src="./illustrations/concept_cpu_fetch_execute.jpg"
              alt="مقطع داخلی پردازنده ۶ هسته‌ای زیر کلاهک نقره‌ای با ساعت مرکزی و ۱۷۰۰ پین طلایی"
              caption="زیرِ کلاهکِ نقره‌ایِ i5-12400F: شش اتاقِ فرمانِ مستقل (۶ هسته) دورِ یک تپش‌سنجِ مرکزی (۴.۴ گیگاهرتز) نشسته‌اند و از طریقِ بزرگراه‌های مسی دستورها را از رم می‌گیرند و اجرا می‌کنند!"
            />

            <div className="pw-subsection">
              <h3>۴.۱ چطور یک برنامه واقعاً اجرا می‌شود؟ (چرخهٔ بگیر ← بفهم ← اجرا کن)</h3>
              <p>
                هر هستهٔ پردازنده کارِ بسیار منظمی را با سرعتِ سرسام‌آور تکرار می‌کند: <strong>۱) دستورِ بعدی را از رم می‌گیرد (Fetch)</strong>، <strong>۲) کدِ باینری‌اش را می‌فهمد (Decode)</strong>، و <strong>۳) محاسبه را در واحدِ ریاضی (ALU) انجام می‌دهد (Execute)</strong>. در شبیه‌سازِ زیر، سرعتِ ساعت را به «۱ تپش در ثانیه» پایین آورده‌ایم تا این چرخه را با چشمِ خودت قدم‌به‌قدم تماشا کنی:
              </p>

              <LogicCpuLab
                initialMode="cpu"
                missionSolved={progress.missions.includes('mission-logic-alarm')}
                onMissionComplete={markMissionComplete}
              />

              <HardwareActivity
                id="activity-cpu"
                badge="کالبدشکافیِ پردازنده"
                title="پردازندهٔ Intel Core i5-12400F"
                subtitle="کلاهکِ نقره‌ایِ پخش‌کنندهٔ گرما (IHS) را از روی بُردِ سبزِ زیرین بلند کن"
                initialViewMode="isolated"
                initialPartId="cpu"
                showSubExplodeToggle={true}
                subExplodeLabel="برداشتنِ کلاهکِ نقره‌ای (IHS)"
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
                eager={params.focus === 'part-4'}
              />
            </div>

            <NextChapterBridge
              nextId="part-5"
              label="فصل ۵: نبرد با گرما و آزمایشگاهِ فیزیکِ خنک‌سازی"
              question="وقتی میلیاردها کلیدِ برقی در یک فضای کوچک ۴.۴ میلیارد بار در ثانیه کار کنند، دما در کمتر از ۵ ثانیه به ۱۰۰ درجه (دمای جوشِ آب!) می‌رسد! چطور جلوی سوختنِ پردازنده را بگیریم؟"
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
            <div className="pw-eyebrow">فصل ۰۵ · فیزیکِ گرما و فناوریِ فضایی</div>
            <h2 className="pw-chapter-title">
              نبرد با گرما: ۴ لولهٔ مسیِ ماهواره‌ای، خمیرِ حرارتی و تونلِ باد
            </h2>
            <p className="pw-lead">
              چهار لولهٔ نارنجی‌رنگِ کولرِ برجکیِ <strong>AWEST GT-AV904</strong> میلهٔ مسیِ معمولی نیستند — آن‌ها <strong>لوله‌های حرارتیِ توخالی (Heatpipes)</strong> هستند که اولین بار در سال ۱۹۶۳ برای خنک کردنِ ماهواره‌های فضایی اختراع شدند!
            </p>
            <p>
              درونِ هر لوله مقدارِ کمی مایعِ مخصوص در فشارِ کم وجود دارد. وقتی CPU داغ می‌شود، مایع در پایینِ لوله فوراً <strong>بخار می‌شود</strong> و با سرعتِ صوت به بالای ۴۲ پرهٔ آلومینیومی می‌رود؛ آنجا بادِ فنِ ۹۲ میلی‌متری آن را خنک می‌کند تا دوباره <strong>مایع شود</strong> و به پایین برگردد!
            </p>

            <ExpandableImage
              src="./illustrations/cooling_heatpipes.jpg?v=2"
              alt="کولر برجکی با ۴ لوله حرارتی مسی و فن نورانی که باد خنک را از میان پره‌های آلومینیومی عبور می‌دهد"
              caption="چرخهٔ پیوستهٔ خنک‌سازی: گرما از کفهٔ مسی واردِ لوله‌های حرارتی می‌شود، در ۴۲ پرهٔ آلومینیومی پخش می‌گردد و بادِ فن آن را به بیرونِ کیس هدایت می‌کند."
            />

            <div className="pw-subsection">
              <h3>۵.۱ آزمایشگاهِ فیزیکِ گرما و چالشِ نجات از ۹۹ درجه!</h3>
              <p>
                ببین اگر <strong>خمیرِ حرارتی (Thermal Paste)</strong> بینِ CPU و کولر نباشد، یا اگر سرعتِ فن‌ها در یک بازیِ سنگینِ ۹۵ واتی کم باشد، چه بلایی سرِ سرعتِ پردازنده می‌آید (پدیدهٔ <strong>Thermal Throttling</strong>):
              </p>

              <ThermalPhysicsLab
                missionSolved={progress.missions.includes('mission-thermal-rescue')}
                onMissionComplete={markMissionComplete}
              />

              <HardwareActivity
                id="activity-cooler"
                badge="کالبدشکافیِ کولرِ برجکی"
                title="خنک‌کنندهٔ AWEST GT-AV904-FRGB (۱۰ قطعهٔ جداشونده)"
                subtitle="فنِ ۹۲ میلی‌متری، گیره‌های سیمی، درپوشِ بالایی و پایهٔ LGA1700 را از هم جدا کن"
                initialViewMode="isolated"
                initialPartId="cpu_cooler"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۱۰ قطعهٔ کولرِ برجکی"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-5'}
              />
            </div>

            <NextChapterBridge
              nextId="part-6"
              label="فصل ۶: رازِ دو حافظه (رمِ ۳۲ گیگ و اس‌اس‌دیِ ۲۵۶ گیگ)"
              question="حالا مغزِ کامپیوتر خنک و با حداکثر سرعتِ ۴.۴ گیگاهرتز می‌تازد. اما اگر یک بازیِ بزرگ را اجرا کنیم، نقشه‌ها و کاراکترهایش دقیقاً کجا نگه‌داری می‌شوند و چرا به دو حافظهٔ جدا نیاز داریم؟"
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
            <div className="pw-eyebrow">فصل ۰۶ · میزِ کار در برابرِ گاوصندوق</div>
            <h2 className="pw-chapter-title">
              چرا کامپیوتر دو نوع حافظه دارد؟ رمِ ۳۲ گیگابایت در برابرِ اس‌اس‌دیِ ۲۵۶ گیگابایت
            </h2>
            <p className="pw-lead">
              اگر یک حافظهٔ دائمیِ ۲۵۶ گیگابایتی (<strong>SSD</strong>) داریم که هیچ‌وقت با خاموش شدنِ برق پاک نمی‌شود، پس چرا به دو شاخه حافظهٔ <strong>RAM (۳۲ گیگابایت Crucial DDR4)</strong> نیاز داریم که به محضِ قطع شدنِ برق تمامِ اطلاعاتش در یک لحظه پاک می‌شود؟ جواب در یک کلمه است: <strong>سرعت!</strong>
            </p>

            <ExpandableImage
              src="./illustrations/ram_workbench.jpg?v=2"
              alt="مقایسه میز کار نورانی رم در جلوی دست و کشوهای گاوصندوق دائمی اس‌اس‌دی در عقب"
              caption="تفاوتِ طلاییِ دو حافظه: قفسه‌های سنگیِ عقب همان حافظهٔ دائمی (SSD) هستند و میزِ شیشه‌ایِ پرنورِ جلوی دست که بازی‌های در حالِ اجرا رویش باز شده‌اند، حافظهٔ رم (RAM) است."
            />

            <MemoryRaceLab />

            <div className="pw-subsection">
              <h3>۶.۱ بررسیِ سه‌بعدیِ دو شاخه رم و حافظهٔ اس‌اس‌دی در کامپیوترِ پارسا</h3>
              <p>
                در دو آزمایشگاهِ سه‌بعدیِ زیر، هم دو ماژولِ رم را از هم جدا کن و هم <strong>گزینهٔ ۴ (نمای پرتوِ ایکس)</strong> را بزن تا ببینی هر کدام دقیقاً کجای کیسِ تو نصب شده‌اند:
              </p>

              <HardwareActivity
                id="activity-ram"
                badge="حافظهٔ موقتِ ۳۲ گیگابایت"
                title="دو ماژولِ رمِ Crucial 32GB DDR4 (2×16GB)"
                subtitle="گزینهٔ ۴ را بزن تا پروازِ رم به شیارهای مادربرد و نمای پرتوِ ایکس را ببینی!"
                initialViewMode="isolated"
                initialPartId="ram"
                showSubExplodeToggle={true}
                subExplodeLabel="جدا کردنِ دو شاخهٔ ۱۶ گیگابایتیِ رم"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-6'}
              />

              <HardwareActivity
                id="activity-ssd"
                badge="گاوصندوقِ دائمیِ ۲۵۶ گیگابایت"
                title="حافظهٔ اس‌اس‌دیِ Exascend 256GB SATA SSD"
                subtitle="بدونِ هیچ دیسکِ چرخان — کاملاً بی‌صدا و مقاوم در برابرِ ضربه"
                initialViewMode="isolated"
                initialPartId="ssd"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ پیچ‌های نگهدارندهٔ SSD"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-6'}
              />
            </div>

            <NextChapterBridge
              nextId="part-7"
              label="فصل ۷: کارت گرافیک (RTX 5060 Ti)، پیکسل‌ها و نرخِ فریم"
              question="حالا نقشهٔ بازی روی میزِ رم آماده است و CPU فیزیکِ بازی را حساب کرده؛ اما چه کسی قرار است بیش از ۲ میلیون نقطهٔ رنگی را بیش از ۱۰۰ بار در هر ثانیه نقاشی کند؟"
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
            <div className="pw-eyebrow">فصل ۰۷ · جادوگرِ دنیاهای سه‌بعدی</div>
            <h2 className="pw-chapter-title">
              کارت گرافیک (GeForce RTX 5060 Ti): هزاران نقاشِ هم‌زمان و ۵ لایهٔ مهندسی
            </h2>
            <p className="pw-lead">
              تفاوتِ <strong>CPU</strong> و <strong>GPU</strong> یکی از درخشان‌ترین ایده‌های تاریخِ مهندسی است: پردازنده (CPU) مثلِ <strong>۶ استادِ ریاضیِ فوق‌باهوش</strong> است که مسائلِ زنجیره‌ایِ پیچیده را یکی‌یکی حل می‌کنند؛ اما کارت گرافیک (GPU) ارتشی از <strong>هزاران نقاشِ هم‌زمان</strong> دارد که کلِ ۲ میلیون پیکسلِ صفحه را در یک چشم‌به‌هم‌زدن با هم رنگ می‌کنند!
            </p>

            <ExpandableImage
              src="./illustrations/gpu_pixels.jpg?v=2"
              alt="مقایسه بازی ساده Pong در تلویزیون قدیمی با دنیای سه‌بعدی رنگارنگ ساخته شده توسط کارت گرافیک RTX"
              caption="از دو خطِ سفید در بازیِ Pong (سال ۱۹۷۲) تا کارت گرافیکِ RTX تو که پرتوهای نور، سایه‌ها و جزیره‌های سه‌بعدی را زنده نقاشی می‌کند."
            />

            <GpuPixelCanvasLab />

            <div className="pw-subsection">
              <h3>۷.۱ کالبدشکافیِ ۵ لایهٔ کارت گرافیکِ GIGABYTE RTX 5060 Ti WINDFORCE</h3>
              <p>
                کارت گرافیکِ تو آن‌قدر قدرتمند و پرکار است که خودش به تنهایی یک کامپیوترِ مستقل با بُردِ اختصاصی، حافظهٔ ویدیویی (VRAM)، رادیاتورِ ۳ تکه با ۳ لولهٔ مسی و <strong>۲ فنِ خلاف‌جهت (Alternate Spinning)</strong> دارد! در صحنهٔ زیر هر ۵ لایه‌اش را از هم باز کرده‌ایم:
              </p>

              <HardwareActivity
                id="activity-gpu"
                badge="کالبدشکافیِ ۵ لایه · ۲۸ قطعه"
                title="کارت گرافیکِ GIGABYTE GeForce RTX 5060 Ti WINDFORCE"
                subtitle="بک‌پلیتِ فلزی، بُردِ اصلی، براکتِ ۴ پورته، رادیاتورِ مسی و ۲ فنِ Windforce"
                initialViewMode="isolated"
                initialPartId="gpu"
                initialSubExplode={true}
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۵ لایهٔ کارت گرافیک"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-7'}
              />

              <ExpandableImage
                src="./illustrations/concept_monitor_pixels.jpg?v=2"
                alt="ذره‌بین روی صفحه مانیتور که شبکه زیرپیکسل‌های قرمز، سبز و آبی RGB را نشان می‌دهد"
                caption="وقتی کارت گرافیک هر فریم را کامل کرد، از کابلِ DisplayPort یا HDMI به مانیتور می‌فرستد تا بیش از ۲ میلیون سه‌تاییِ قرمز، سبز و آبی (RGB) روشن شوند."
              />
            </div>

            <NextChapterBridge
              nextId="part-8"
              label="فصل ۸: نیروگاهِ ۸۵۰ وات (PSU) و رگ‌های برق"
              question="همهٔ قهرمان‌های ما سرِ جایشان نشسته‌اند، اما بدونِ انرژیِ برق بی‌جان‌اند! چرا برقِ ۲۲۰ ولتِ پریزِ دیوار در یک ثانیه تراشه‌ها را می‌سوزاند و داخلِ جعبهٔ سیاهِ پاور چه قطعاتی آن را رام می‌کنند؟"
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
            <div className="pw-eyebrow">فصل ۰۸ · نیروگاهِ انرژی و شبکهٔ کابل‌ها</div>
            <h2 className="pw-chapter-title">
              پاورِ ۸۵۰ وات (ASRock PRO-850B): رام کردنِ برقِ وحشیِ ۲۲۰ ولت
            </h2>
            <p className="pw-lead">
              برقی که از پریزِ دیوار می‌آید <strong>۲۲۰ ولتِ متناوب (AC)</strong> است؛ پرقدرت و خشن که جهتش ۵۰ بار در ثانیه عوض می‌شود. اما ترانزیستورهای ظریفِ پردازنده و کارت گرافیک به برقِ کاملاً صاف و ملایمِ <strong>۱۲ ولت، ۵ ولت و ۳.۳ ولتِ مستقیم (DC)</strong> نیاز دارند!
            </p>

            <ExpandableImage
              src="./illustrations/concept_psu_powerhouse.jpg"
              alt="مقطع داخلی پاور ۸۵۰ وات با ورود برق ۲۲۰ ولت، سیم‌پیچ مسی، دو ترانسفورماتور زرد، هیت‌سینک، فن ۱۲۰ میلی‌متری بالا و خروج جریان‌های ۱۲ و ۵ و ۳.۳ ولت"
              caption="ترتیبِ واقعیِ مونتاژِ پاور از پایین به بالا: ۱) بُردِ اصلی، سیم‌پیچِ مسی، دو ترانسفورماتورِ زرد و دو هیت‌سینک در کف ← ۲) فنِ ۱۲۰ میلی‌متری در فضای بازِ بالای هیت‌سینک‌ها ← ۳) قابِ فولادیِ رویی!"
            />

            <div className="pw-subsection">
              <h3>۸.۱ کالبدشکافیِ سه‌بعدیِ ۴ طبقهٔ پاور و رگ‌های برق</h3>
              <p>
                در دنیای واقعی باز کردنِ پاور خطرناک است چون خازن‌هایش برق ذخیره می‌کنند؛ اما در مدلِ سه‌بعدیِ ما با خیالِ راحت هر ۴ طبقهٔ واقعیِ پاورِ <strong>ASRock PRO-850B</strong> را از پایین به بالا ببین — فنِ ۱۲۰ میلی‌متری دقیقاً در طبقهٔ میانی بالای هیت‌سینک‌ها می‌چرخد و باد را روی ترانسفورماتورها می‌وزد:
              </p>

              <HardwareActivity
                id="activity-psu"
                badge="کالبدشکافیِ ۴ طبقهٔ پاور · ۱۳ قطعه"
                title="پاورِ ASRock PRO-850B 850W 80Plus Bronze"
                subtitle="کف: بُرد و ترانس‌های زرد ← میانه: فنِ ۱۲۰ میلی‌متری ← سقف: قابِ فولادیِ U-شکل"
                initialViewMode="isolated"
                initialPartId="psu"
                initialSubExplode={true}
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردنِ ۴ طبقهٔ پاور"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-8'}
              />

              <HardwareActivity
                id="activity-cables"
                badge="شبکهٔ کابل‌های درونی · ۵۵ قطعه"
                title="کابل‌های ۲۴ پین مادربرد، ۸ پین CPU، ۸ پین RTX و SATA"
                subtitle="لایه‌ها را باز کن تا تک‌تکِ سرسوکت‌های برق و دیتا از جایشان فاصله بگیرند"
                initialViewMode="isolated"
                initialPartId="cables"
                showSubExplodeToggle={true}
                subExplodeLabel="جدا کردنِ سرسوکت‌های کابل‌ها"
                showPartViews={true}
                theme={theme}
                eager={params.focus === 'part-8'}
              />
            </div>

            <NextChapterBridge
              nextId="part-9"
              label="فصل ۹: کیبورد، ماوس، مانیتور، صدا و اینترنت"
              question="حالا تمامِ ۴۶۸ قطعهٔ داخلِ کیس را می‌شناسیم! اما کیبورد، دوربینِ زیرِ ماوس و مانیتور چطور به پشتِ کیس وصل می‌شوند؟ صدای بازی از کجا می‌آید و اینترنت چطور از کفِ اقیانوس به اتاقِ تو می‌رسد؟"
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
            <div className="pw-eyebrow">فصل ۰۹ · پیوندِ کامپیوتر با تو و کلِ جهان</div>
            <h2 className="pw-chapter-title">
              فراتر از جعبهٔ کیس: کیبورد، ماوس، مانیتور، جادوی صدا و سفر به اینترنت
            </h2>
            <p className="pw-lead">
              تا اینجا درونِ جعبهٔ شیشه‌ای را کشف کردیم. حالا وقتِ شناختنِ پل‌هایی است که کامپیوتر را به دست‌ها، چشم‌ها، گوش‌های تو و به میلیاردها کامپیوترِ دیگر در سراسرِ کرهٔ زمین وصل می‌کنند!
            </p>

            {/* 9.1 Inside Keyboard & Optical Mouse */}
            <div className="pw-subsection">
              <h3>۹.۱ درونِ کیبورد و ماوس چه خبر است؟ (دوربینِ عکاسیِ مخفی زیرِ ماوس!)</h3>
              <p>
                زیرِ دکمه‌های <strong>کیبورد</strong>، یک شبکهٔ توری از سیم‌های عمودی و افقی قرار دارد؛ هر دکمه یک شمارهٔ رمزی (Scan Code) دارد و به محضِ فشار دادن، تراشهٔ کیبورد آن کد را از سیمِ <strong>USB</strong> به مادربرد مخابره می‌کند.
              </p>
              <p>
                و رازِ جالب‌تر در زیرِ <strong>ماوسِ نوری</strong> پنهان شده است! چرا زیرِ ماوس نور می‌تابد؟ چون داخلش یک <strong>دوربینِ عکاسیِ فوق‌سریع</strong> نشسته که در هر ثانیه <strong>هزاران عکسِ میکروسکوپی از بافتِ پدِ ماوس</strong> می‌گیرد و هر عکس را با عکسِ یک هزارمِ ثانیه قبل مقایسه می‌کند تا جهتِ حرکتِ دستت را با دقتِ میکرومتری محاسبه کند!
              </p>

              <ExpandableImage
                src="./illustrations/concept_mouse_keyboard_inside.jpg"
                alt="مقطع ماکرو از فنرها و شبکه سیم‌های زیر دکمه‌های کیبورد در کنار دوربین نوری قرمز زیر ماوس روی پد"
                caption="سمتِ چپ: فنرها و شبکهٔ ماتریسیِ زیرِ کلیدهای کیبورد · سمتِ راست: چراغِ قرمز و دوربینِ نوریِ مخفی درونِ ماوس که از بافتِ پد عکس‌برداری می‌کند!"
              />
            </div>

            {/* 9.2 Rear Ports Map + 3D Explorer + Interactive Wiring Mission */}
            <div className="pw-subsection">
              <h3>۹.۲ نقشهٔ پشتِ کیس: هر سیمِ روی میز به کجا وصل می‌شود؟</h3>
              <p>
                پشتِ کیسِ تو سه ناحیهٔ مشخص دارد: در بالا <strong>پنلِ عمودیِ مادربرد</strong> (برای USB کیبورد و ماوس، کابلِ اینترنتِ LAN و فیش‌های رنگیِ صدا)، در میانه <strong>براکتِ افقیِ کارت گرافیکِ RTX 5060 Ti</strong> (محلِ درستِ اتصالِ کابلِ مانیتور!) و در پایین <strong>ورودیِ برقِ پاور</strong>.
              </p>

              <ExpandableImage
                src="./illustrations/concept_peripherals_ports.jpg?v=2"
                alt="نقشه اتصال کابل‌های کیبورد و ماوس به پورت USB مادربرد و کابل مانیتور به پورت افقی کارت گرافیک در پشت کیس"
                caption="قانونِ طلاییِ سیم‌کشی: کیبورد و ماوس به USBهای بالای مادربرد وصل می‌شوند، اما کابلِ مانیتور همیشه باید به درگاهِ افقیِ کارت گرافیک در پایین‌تر وصل شود!"
              />

              <HardwareActivity
                id="activity-rear-ports"
                badge="بازرسیِ سه‌بعدیِ پشت و سقفِ کیس"
                title="درگاه‌های ورودی و خروجی (Rear I/O Ports)"
                subtitle="روی ۶ دکمهٔ «ذره‌بینِ جزئیات» کلیک کن تا دوربین روی هر درگاه زوم کند"
                initialViewMode="assembled"
                initialPartId="case"
                initialCamera={{
                  pos: [-0.46, 0.25, 0.14],
                  target: [-0.15, 0.22, -0.03],
                }}
                showPartViews={true}
                showSubpartPills={true}
                theme={theme}
                eager={params.focus === 'part-9'}
              />

              <CableWorkbenchMission
                missionSolved={progress.missions.includes('mission-cable-workbench')}
                onMissionComplete={markMissionComplete}
              />
            </div>

            {/* 9.3 Where Sound Comes From + REAL Web Audio Synthesizer */}
            <div className="pw-subsection">
              <h3>۹.۳ صدا از کجا می‌آید؟ چطور ۰ و ۱ هوا را می‌لرزاند!</h3>
              <p>
                در دنیای واقعی، <strong>صدا یعنی لرزشِ مولکول‌های هوا</strong>. اما داخلِ کامپیوتر فقط اعدادِ ۰ و ۱ ذخیره شده است!
                برای زنده کردنِ موسیقی و صدای بازی، تراشهٔ <strong>مبدلِ دیجیتال به آنالوگ (DAC)</strong> در گوشهٔ پایین-چپِ مادربرد، هر ثانیه ۴۸٬۰۰۰ عددِ صفر و یک را به یک <strong>موجِ برقیِ نرم</strong> تبدیل می‌کند و از <strong>فیشِ سبزِ پشتِ کیس</strong> به هدفون می‌فرستد.
                درونِ هدفون، آن موجِ برقی از یک سیم‌پیچِ مسی کنارِ آهنربا می‌گذرد و صفحهٔ دیافراگم را می‌لرزاند تا موجِ واقعیِ صدا در هوا ساخته شود! (و میکروفونِ فیشِ صورتی دقیقاً برعکسِ همین کار را انجام می‌دهد.)
              </p>

              <ExpandableImage
                src="./illustrations/concept_sound_workshop.jpg"
                alt="تبدیل نقطه‌های دیجیتال در تراشه DAC مادربرد به موج رنگین‌کمانی از فیش سبز به آهنربا و دیافراگم هدفون و رسیدن امواج هوا به گوش"
                caption="سفرِ صدا: نقطه‌های دیجیتال ۰ و ۱ واردِ تراشهٔ طلاییِ DAC می‌شوند ← موجِ برقی از فیشِ سبز واردِ سیم‌پیچ و آهنربای هدفون می‌شود ← دیافراگم هوا را می‌لرزاند و موسیقی به گوش می‌رسد!"
              />

              <SoundWaveSynthesizer />
            </div>

            {/* 9.4 How PC Connects to the Internet + Live Packet Lab */}
            <div className="pw-subsection">
              <h3>۹.۴ کامپیوتر چطور به اینترنت وصل می‌شود؟ (بسته‌های داده و لیزرهای کفِ اقیانوس!)</h3>
              <p>
                ۹۹ درصدِ اینترنتِ جهان در آسمان نیست — بلکه به شکلِ <strong>پرتوهای نورِ لیزر درونِ کابل‌های شیشه‌ایِ فیبرِ نوری در زیرِ زمین و کفِ اقیانوس‌ها</strong> سفر می‌کند!
                وقتی در یک بازیِ آنلاین پیام یا حرکتی می‌فرستی، کارتِ شبکهٔ مادربردت آن را به پاکت‌های شماره‌گذاری‌شده‌ای به نام <strong>بستهٔ داده (Packet)</strong> می‌شکند، از درگاهِ <strong>RJ-45 LAN</strong> (یا وای‌فای) به مودمِ خانه می‌فرستد، و بسته‌ها با سرعتِ ۲۰۰٬۰۰۰ کیلومتر در ثانیه به سرورِ بازی در قارهٔ دیگر می‌رسند و برمی‌گردند!
              </p>

              <ExpandableImage
                src="./illustrations/concept_internet_journey.jpg?v=2"
                alt="سفر بسته‌های داده از کامپیوتر و مودم خانه به کابل فیبر نوری در کف اقیانوس زیر نهنگ و زیردریایی تا برج سرور جهانی"
                caption="از اتاقِ تو تا آن‌سوی اقیانوس در ۵۰ هزارمِ ثانیه: بسته‌های داده از پورتِ لن به روتر می‌روند و به شکلِ پرتوهای لیزر از کابل‌های فیبرِ نوریِ کفِ دریا عبور می‌کنند!"
              />

              <InternetPacketLab />
            </div>

            <NextChapterBridge
              nextId="part-10"
              label="فصل ۱۰: کارآگاهِ سخت‌افزار و گواهینامهٔ پارسا"
              question="حالا تو هم رازِ صفر و یک و دروازه‌های منطقی را می‌دانی، هم تمامِ ۴۶۸ قطعهٔ کیس را می‌شناسی، و هم فیزیکِ گرما، پیکسل، صدا و اینترنت را آزموده‌ای. آماده‌ای در ۶ پروندهٔ واقعیِ کارآگاهِ سخت‌افزار خودت را محک بزنی؟"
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
            <div className="pw-eyebrow">فصل ۱۰ · آزمونِ عملیِ مهندسی</div>
            <h2 className="pw-chapter-title">
              کارآگاهِ سخت‌افزار: ۶ پروندهٔ واقعیِ تعمیرِ کامپیوتر
            </h2>
            <DoctorPcCapstone
              solvedMissions={progress.missions}
              onMissionComplete={markMissionComplete}
            />
          </div>
        </section>

        <footer className="pw-footer">
          <div className="pw-chapter-inner">
            <p>
              کارگاهِ تعاملیِ کامپیوترِ پارسا · مدلِ سه‌بعدیِ دقیقِ ۴۶۸ قطعهٔ واقعی · ۸ آزمایشگاهِ زنده و ۵ ماموریتِ مهندسی
            </p>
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
    focus: sp.get('focus') || '',
  };
}
