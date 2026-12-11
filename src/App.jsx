import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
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
  RotateCw,
  ZoomIn,
  Maximize,
  ArrowLeft,
  Lightbulb,
  Sparkles,
  History,
  AlertCircle,
  CheckCircle2,
  Flag,
  Layers,
  Eye,
  EyeOff,
} from 'lucide-react';
import BackgroundPixels from './components/BackgroundPixels';
import HardwareActivity from './components/HardwareActivity';
import FanControls, { useFanMotion } from './components/FanControls';
import PCScene3D from './components/LazyPCScene';
import ChapterOpening from './components/ChapterOpening';
import ChapterTrail from './components/ChapterTrail';
import ExpandableImage from './components/ExpandableImage';
import PartPhotos from './components/PartPhotos';
import SavedDrawing from './components/story/SavedDrawing';
import NetworkBunny from './components/story/NetworkBunny';
import SoundPostcard from './components/story/SoundPostcard';
import PixelHeart from './components/story/PixelHeart';
import { LampGame, BridgeGame, CoolingGame, BatteryCar } from './components/story/WorkshopGames';
import FinCoolingGame from './components/story/FinCoolingGame';
import { MessageGame, MotherboardRoles } from './components/story/MotherboardMessages';
import { MouseGame, EnvelopeGame, PainterGame, SoundDetective } from './components/story/DiscoveryGames';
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
import MessageRouteExamples from './components/labs/MessageRouteExamples';
import CableWorkbenchMission from './components/labs/CableWorkbenchMission';
import PowerRoutes from './components/labs/PowerRoutes';
import DoctorPcCapstone from './components/labs/DoctorPcCapstone';
import { CASE_REAR_VIEW, PC_PARTS } from './data/pcEducationData';
import {
  CHAPTERS,
  MISSIONS,
  loadProgress,
  saveProgress,
  PROGRESS_KEY,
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
  RotateCw,
  ZoomIn,
  Maximize,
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

function missionTarget(id) {
  let target = document.getElementById(id);
  if (!target && MISSIONS.some(mission => mission.id === id)) {
    const tab = document.querySelector(`[data-reveals-mission="${id}"]`);
    if (tab) flushSync(() => tab.click());
    target = document.getElementById(id);
  }
  return target;
}

function focusBookTarget(element) {
  if (!element.matches('button, a[href], input, select, textarea, summary, [tabindex]')) element.tabIndex = -1;
  element.focus({ preventScroll: true });
}

function positionBelowHeader(element) {
  const headerHeight = document.querySelector('.pw-header').offsetHeight;
  const certificate = element.closest('.pw-certificate');
  const container = element.matches('[role="tab"]') ? element.closest('.pw-lab') : certificate;
  const target = container || element;
  let offset = target.getBoundingClientRect().top - headerHeight - 10;
  if (certificate && element !== certificate) {
    // Keep the report heading in view whenever the focused stamp fits below it.
    const stamp = element.getBoundingClientRect();
    const showStamp = Math.min(stamp.bottom - window.innerHeight + 10, stamp.top - headerHeight - 10);
    offset = Math.max(offset, showStamp);
  }
  window.scrollTo({ top: scrollY + offset, behavior: 'instant' });
}

// Leave room for all four screws when they slide out of the SSD housing.
const ssdScrewsOnTable = { pos: [0.10, 0.055, -0.56], target: [0, 0.23, 0] };

const workbenchParts = {
  case: ['جدا کردن پنل‌های کیس', 'بستن پنل‌های کیس'],
  case_fans: ['فاصله دادن به فن‌ها', 'کنار هم گذاشتن فن‌ها'],
  cpu: ['برداشتن کلاهک فلزی', 'گذاشتن کلاهک فلزی'],
  cpu_cooler: ['جدا کردن فن از خنک‌کننده', 'بستن فن خنک‌کننده'],
  ram: ['فاصله دادن به دو شاخهٔ رم', 'نزدیک کردن دو شاخهٔ رم'],
  ssd: ['باز کردن پیچ‌های اس‌اس‌دی', 'بستن پیچ‌های اس‌اس‌دی'],
  gpu: ['جدا کردن لایه‌های کارت', 'بستن لایه‌های کارت'],
  psu: ['جدا کردن لایه‌های مدل پاور', 'بستن مدل پاور'],
};

const bookmarkKey = 'parsa-reading-chapter';
const compactBook = '(max-width: 1080px)';

function savedChapter() {
  try {
    const id = localStorage.getItem(bookmarkKey);
    return CHAPTERS.find(chapter => chapter.id === id && id !== 'hero') || null;
  } catch {
    return null;
  }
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
  const [params, setParams] = useState(readParams);
  useEffect(() => {
    let frame;
    function onHistory(event) {
      // An enlarged photo makes the rest of the document inert, even if its
      // chapter becomes hidden during Back or Forward navigation.
      document.querySelector('.pw-lightbox-dialog[open]')?.close();
      const targetParams = readParams();
      setCheatSheetOpen(false);
      if (targetParams.playground || window.matchMedia(compactBook).matches) {
        setPlaygroundOpen(targetParams.playground);
      }
      setParams(targetParams);
      cancelAnimationFrame(frame);
      const returnTo = event.state?.bookReturnTo;
      const id = returnTo || window.location.hash.slice(1) || targetParams.section || targetParams.focus;
      const fromReading = event.state?.reportFromReading;
      if (!id && !fromReading) return;
      frame = requestAnimationFrame(() => {
        if (!id) {
          const report = document.querySelector('.pw-trail-report');
          const opener = report?.getClientRects().length ? report : menuButton.current;
          opener?.focus({ preventScroll: true });
          return;
        }
        const target = missionTarget(id);
        if (!target?.getClientRects().length) return;
        focusBookTarget(target);
        // Ordinary history entries keep the browser's saved reading position.
        if (returnTo || MISSIONS.some(mission => mission.id === id)) positionBelowHeader(target);
      });
    }
    window.addEventListener('popstate', onHistory);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', onHistory);
    };
  }, []);

  const [theme, setTheme] = useState(() => getInitialColorScheme(params.theme));
  const [compactLayout, setCompactLayout] = useState(() => window.matchMedia(compactBook).matches);
  const [sidebarOpen, setSidebarOpen] = useState(!compactLayout);
  const desktopContentsOpen = useRef(true);
  const menuButton = useRef(null);
  const sidebar = useRef(null);
  const [playgroundOpen, setPlaygroundOpen] = useState(params.playground);
  const workbenchCoversBook = compactLayout && playgroundOpen;
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const panelRef = useRef(null);
  const panelOpener = useRef(null);
  const returnToReference = useRef(null);
  const [referencePart, setReferencePart] = useState(null);
  const [coverGameOpen, setCoverGameOpen] = useState(false);
  const [coverGameStarted, setCoverGameStarted] = useState(false);
  const coverGame = useRef(null);
  const coverGameButton = useRef(null);
  const [activeSection, setActiveSection] = useState('hero');
  const [bookmark, setBookmark] = useState(savedChapter);

  useEffect(() => {
    if (activeSection === 'hero') return;
    const chapter = CHAPTERS.find(chapter => chapter.id === activeSection);
    if (!chapter) return;
    setBookmark(chapter);
    try {
      localStorage.setItem(bookmarkKey, chapter.id);
    } catch {
      // Keep the bookmark in memory when this browser disables storage.
    }
  }, [activeSection]);

  // Persisted learner progress (visited chapters + solved missions)
  const [progress, setProgress] = useState(() => loadProgress());

  // Slide-out Free 3D Playground Drawer State
  const [pgViewMode, setPgViewMode] = useState('assembled');
  const [pgPartId, setPgPartId] = useState(null);
  const pgReturnPart = useRef(null);
  const focusGridPart = useCallback(button => {
    if (button && button.dataset.part === pgReturnPart.current) {
      pgReturnPart.current = null;
      button.focus({ preventScroll: true });
    }
  }, []);
  const [pgExplode, setPgExplode] = useState(params.explode ? 1 : 0);
  const pgSpreadPercent = Math.round(pgExplode * 100).toLocaleString('fa-IR') + '٪';
  const [pgSubExplode, setPgSubExplode] = useState(false);
  const [pgHideCase, setPgHideCase] = useState(false);
  const [pgSocketOpen, setPgSocketOpen] = useState(false);
  const [pgLight, setPgLight] = useState(true);
  const [pgSpin, setPgSpin] = useFanMotion();

  const markMissionComplete = useCallback((missionId) => {
    setProgress((prev) => {
      if (prev.missions.includes(missionId)) return prev;
      return saveProgress({ ...prev, missions: [...prev.missions, missionId] });
    });
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light', theme === 'light');
    root.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
  }, [theme]);

  useLayoutEffect(() => {
    const syncScheme = () => setTheme(getInitialColorScheme(readParams().theme));
    const onStorage = event => {
      if (event.storageArea !== localStorage) return;
      if (event.key === null) setProgress(loadProgress());
      if (event.key === PROGRESS_KEY && event.newValue) setProgress(previous => saveProgress(previous, event.newValue));
      if (event.key === 'parsa-color-scheme' || event.key === null) syncScheme();
    };
    const query = window.matchMedia('(prefers-color-scheme: light)');
    window.addEventListener('storage', onStorage);
    // Keep existing badges from older editions, even when opening an already visited chapter.
    setProgress(saveProgress());
    window.addEventListener('popstate', syncScheme);
    query.addEventListener('change', syncScheme);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('popstate', syncScheme);
      query.removeEventListener('change', syncScheme);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      if (next === getSystemScheme()) localStorage.removeItem('parsa-color-scheme');
      else localStorage.setItem('parsa-color-scheme', next);
    } catch {
      // The choice still applies to the current page.
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.delete('theme');
      window.history.replaceState(window.history.state, '', url);
      setParams(readParams());
    }
    setTheme(next);
  };

  useLayoutEffect(() => {
    const compact = window.matchMedia(compactBook);
    const resize = () => {
      const open = !compact.matches && desktopContentsOpen.current;
      const fullDesk = compact.matches && document.getElementById('part-workbench');
      if (fullDesk && document.activeElement?.closest('main, #book-contents')) {
        fullDesk.querySelector('.pw-side-panel-hdr button')?.focus({ preventScroll: true });
      } else if (!open && sidebar.current?.contains(document.activeElement)) {
        menuButton.current?.focus({ preventScroll: true });
      }
      setCompactLayout(compact.matches);
      setSidebarOpen(open);
    };
    compact.addEventListener('change', resize);
    resize();
    return () => compact.removeEventListener('change', resize);
  }, []);

  function toggleContents() {
    const compact = window.matchMedia(compactBook).matches;
    const open = workbenchCoversBook || !sidebarOpen;
    if (!compact) desktopContentsOpen.current = open;
    flushSync(() => {
      if (workbenchCoversBook) setPlaygroundOpen(false);
      setSidebarOpen(open);
    });
    if (compact && open) {
      sidebar.current?.querySelector('[aria-current]')?.focus({ preventScroll: true });
    }
  }

  useEffect(() => {
    if (!sidebarOpen || !window.matchMedia(compactBook).matches) return;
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
        return saveProgress({ ...prev, visited: [...prev.visited, current] });
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    const targetId = window.history.state?.bookReturnTo || window.location.hash.slice(1) || params.section || params.focus;
    const targetEl = document.getElementById(targetId);
    if (!targetEl?.getClientRects().length) {
      onScroll();
      return () => window.removeEventListener('scroll', onScroll);
    }

    // A restored stamp is also the starting point for the next keyboard action.
    if (targetEl.closest('.pw-certificate') && !targetEl.closest('[inert]') && document.activeElement === document.body) {
      focusBookTarget(targetEl);
    }
    const positionAtTarget = () => positionBelowHeader(targetEl);
    // Let fonts, images and the mobile sidebar settle without losing the deep link.
    const layout = new ResizeObserver(positionAtTarget);
    const gestures = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    const stopFollowing = () => {
      layout.disconnect();
      gestures.forEach(event => window.removeEventListener(event, stopFollowing, true));
    };
    positionAtTarget();
    onScroll();
    layout.observe(document.body);
    // A key that opened this destination has already passed the window's capture phase.
    gestures.forEach(event => window.addEventListener(event, stopFollowing, { passive: true, capture: true }));
    const settleTimeout = window.setTimeout(stopFollowing, 5000);
    return () => {
      stopFollowing();
      window.clearTimeout(settleTimeout);
      window.removeEventListener('scroll', onScroll);
    };
  }, [params.focus]);

  const scrollToChapter = useCallback((id, targetId = id) => {
    const el = missionTarget(targetId);
    if (!el) return;

    const url = new URL(window.location.href);
    url.searchParams.delete('section');
    url.hash = targetId;
    const changeFocus = params.focus && params.focus !== id;
    const closeWorkbench = playgroundOpen && window.matchMedia(compactBook).matches;
    if (closeWorkbench) url.searchParams.delete('playground');
    if (changeFocus) {
      if (id === 'hero') url.searchParams.delete('focus');
      else url.searchParams.set('focus', id);
    }
    if (url.href !== window.location.href || window.history.state?.bookReturnTo) window.history.pushState(null, '', url);
    if (changeFocus || closeWorkbench || cheatSheetOpen) {
      flushSync(() => {
        if (changeFocus) setParams(readParams());
        if (closeWorkbench) setPlaygroundOpen(false);
        if (cheatSheetOpen) setCheatSheetOpen(false);
        setReferencePart(null);
      });
    }
    if (window.matchMedia(compactBook).matches) setSidebarOpen(false);
    setActiveSection(id);
    focusBookTarget(el);
    // Jump directly so chapters passed on the way aren't marked as visited.
    positionBelowHeader(el);
  }, [params.focus, playgroundOpen, cheatSheetOpen]);

  function openCertificate() {
    const address = window.location.hash.slice(1) || new URLSearchParams(window.location.search).get('section');
    const addressed = document.getElementById(address);
    const certificate = addressed?.closest('.pw-certificate');
    if (certificate && activeSection === 'part-10' && !workbenchCoversBook) {
      const saved = document.getElementById(window.history.state?.bookReturnTo);
      const target = certificate.contains(saved) ? saved : addressed;
      if (window.matchMedia(compactBook).matches) setSidebarOpen(false);
      setCheatSheetOpen(false);
      focusBookTarget(target);
      positionBelowHeader(target);
      return;
    }
    if (!address && !params.focus && !window.history.state?.bookReturnTo) {
      // Browser Back restores the scroll position in the continuous book.
      window.history.replaceState({ ...window.history.state, reportFromReading: true }, '');
    }
    const currentMission = MISSIONS.find(mission => mission.chapterId === activeSection);
    scrollToChapter('part-10', 'doctor-certificate');
    if (!currentMission) return;
    const badge = document.getElementById('badge-' + currentMission.id);
    if (!badge) return;
    badge.focus({ preventScroll: true });
    positionBelowHeader(badge);
    window.history.replaceState({ ...window.history.state, bookReturnTo: badge.id }, '');
  }

  useEffect(() => {
    if (!coverGameOpen) return;
    const game = coverGame.current;
    game.querySelector('.bunny-desk[data-first-action], .bunny-jump')?.focus({ preventScroll: true });
    if (game.getBoundingClientRect().top > window.innerHeight / 3) positionBelowHeader(game);
  }, [coverGameOpen]);

  function closeCoverGame() {
    setCoverGameOpen(false);
    coverGameButton.current?.focus();
  }

  const selectedPgPart = PC_PARTS.find(part => part.id === pgPartId);
  const onPartsTable = pgViewMode === 'isolated';
  const tableFanHasLights = pgViewMode === 'assembled' || (onPartsTable && ['case_fans', 'cpu_cooler'].includes(pgPartId));
  const separationLabels = onPartsTable && workbenchParts[pgPartId];
  const viewId = pgSocketOpen && pgPartId === 'motherboard' ? 'side'
    : pgSubExplode ? 'layers' : 'front';
  const partCamera = pgSubExplode && pgPartId === 'ssd' ? ssdScrewsOnTable
    : selectedPgPart?.views?.find(view => view.id === viewId);

  const selectModel = (partId) => {
    if (document.activeElement?.closest('#part-workbench .tv-3d-chip')) {
      panelRef.current?.querySelector('.part-picker select')?.focus({ preventScroll: true });
    }
    pgReturnPart.current = null;
    setPgPartId(partId);
    setPgViewMode('isolated');
    setPgSubExplode(false);
    setPgSocketOpen(false);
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
  }, [playgroundOpen, cheatSheetOpen]);

  const handlePanelKeyDown = event => {
    if (event.key === 'Escape' && !event.defaultPrevented && event.target.tagName !== 'SELECT') {
      event.preventDefault();
      closePanel();
    }
  };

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
            onClick={toggleContents}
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

        <ChapterTrail activeSection={activeSection} progress={progress} onNavigate={scrollToChapter} onCertificate={openCertificate} />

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
        inert={workbenchCoversBook ? '' : undefined}
        ref={sidebar}
        className={`pw-sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="فهرست فصل‌های کتاب"
      >
        <div className="pw-sidebar-inner">
          {sidebarOpen && (
            <div className="pw-sidebar-head">
              <span>فهرست فصل‌ها</span>
              <span className="pw-visited-count">
                {progress.visited.filter(id => id !== 'hero').length.toLocaleString('fa-IR')} از {(CHAPTERS.length - 1).toLocaleString('fa-IR')} دیده شده
              </span>
            </div>
          )}

          <nav className="pw-nav-list" aria-label="فصل‌ها و مأموریت‌ها">
            {CHAPTERS.map(ch => {
              const isActive = activeSection === ch.id;
              const mission = MISSIONS.find(item => item.id === ch.missionId);
              const earned = mission && progress.missions.includes(mission.id);
              return (
                <div className="pw-nav-row" key={ch.id}>
                  <button type="button" className={`pw-nav-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => scrollToChapter(ch.id)} aria-label={ch.navLabel}
                    aria-current={isActive ? 'location' : undefined} title={ch.partLabel + '، ' + ch.navLabel}>
                    <span className="pw-nav-icon"><ChapterIcon name={ch.icon} size={15} /></span>
                    {sidebarOpen && <span className="pw-nav-label">{ch.navLabel}</span>}
                  </button>
                  {sidebarOpen && mission && (
                    <button type="button" className="pw-nav-mission" data-earned={earned}
                      onClick={() => scrollToChapter(ch.id, mission.id)}
                      aria-label={(earned ? 'مرور مأموریت ' : 'رفتن به مأموریت ') + mission.shortTitle}
                      title={(earned ? 'مأموریت انجام شده · ' : 'مأموریت · ') + mission.shortTitle}>
                      {earned ? <CheckCircle2 size={16} aria-hidden="true"/> : <Flag size={15} aria-hidden="true"/>}
                    </button>
                  )}
                </div>
              );
            })}
          </nav>
          <button type="button" className="pw-nav-item pw-nav-report" onClick={openCertificate} title="کارنامه‌ی من" aria-label="کارنامه‌ی من">
            <span className="pw-nav-icon"><Award size={16} aria-hidden="true" /></span>
            {sidebarOpen && <span className="pw-nav-label">کارنامه‌ی من</span>}
          </button>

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
        <aside id="part-workbench" className="pw-side-panel" ref={panelRef} onKeyDown={handlePanelKeyDown} aria-label="میز سه‌بعدی آزاد">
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
                aria-pressed={pgViewMode === 'assembled'}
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
                aria-pressed={pgViewMode === 'grid'}
                className={`pw-pill-btn ${pgViewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => {
                  pgReturnPart.current = pgPartId;
                  setPgViewMode('grid');
                  setPgPartId(null);
                }}
              >
                <LayoutGrid size={13} />
                <span>چیدمانِ ۱۰ قطعه</span>
              </button>
              {pgViewMode === 'assembled' && (
                <button type="button" className={`pw-pill-btn ${pgHideCase ? 'is-active' : ''}`}
                  aria-pressed={pgHideCase} onClick={() => setPgHideCase(v => !v)}>
                  {pgHideCase ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span>{pgHideCase ? 'نمایش قاب کیس' : 'مخفی کردن قاب کیس'}</span>
                </button>
              )}
              {(pgViewMode === 'assembled' || (onPartsTable && pgPartId === 'motherboard')) && (
                <button type="button" className={`pw-pill-btn ${pgSocketOpen ? 'is-active' : ''}`}
                  aria-pressed={pgSocketOpen} onClick={() => setPgSocketOpen(v => !v)}>
                  <Cpu size={13} /><span>{pgSocketOpen ? 'بستن قاب سوکت' : 'باز کردن قاب سوکت'}</span>
                </button>
              )}
              {(tableFanHasLights || (onPartsTable && ['gpu', 'psu'].includes(pgPartId))) && (
                <FanControls lit={pgLight} onLight={tableFanHasLights ? setPgLight : undefined} spinning={pgSpin} onSpin={setPgSpin} />
              )}
              {separationLabels && (
                <button type="button" className={`pw-pill-btn ${pgSubExplode ? 'is-active' : ''}`}
                  aria-pressed={pgSubExplode} onClick={() => setPgSubExplode(v => !v)}>
                  <Layers size={13} /><span>{separationLabels[pgSubExplode ? 1 : 0]}</span>
                </button>
              )}
            </div>

            {pgViewMode === 'assembled' && (
              <label className="pw-explode-slider">
                <span>فاصله‌ی قطعه‌ها</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={pgExplode}
                  aria-valuetext={pgSpreadPercent}
                  onChange={(e) => setPgExplode(parseFloat(e.target.value))}
                  className="pw-range"
                />
                <strong className="pw-tabular" aria-hidden="true">
                  {pgSpreadPercent}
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
              onSelectPart={selectModel}
              customCamera={onPartsTable ? partCamera : null}
              onGridLabelMount={focusGridPart}
              explodeAmount={pgViewMode === 'assembled' ? pgExplode : 0}
              subExplode={pgSubExplode}
              rgbEnabled={pgLight}
              fansSpinning={pgSpin}
              hideCaseShell={pgViewMode === 'assembled' && pgHideCase}
              socketOpen={pgViewMode !== 'grid' && pgSocketOpen}
              doorOpen={pgSocketOpen}
              viewMode={pgViewMode}
              theme={theme}
            />
          </div>
        </aside>
      )}

      {/* ── Slide-Out Hardware Cheat Sheet Drawer ─────────────────────────── */}
      {cheatSheetOpen && (
        <PartReference panelRef={panelRef} onClose={closePanel} onKeyDown={handlePanelKeyDown}
          onSelect={partId => openPartInPlayground(partId, true)} />
      )}

      {/* ── Main Scrollable Interactive Book (<main>) ─────────────────────── */}
      <main
        id="main-content"
        inert={workbenchCoversBook ? '' : undefined}
        className={`pw-main ${sidebarOpen ? 'with-sidebar' : 'with-rail'} ${
          playgroundOpen ? 'with-playground' : ''
        } ${params.focus ? 'with-focus' : ''}`}
      >
        {/* ══════════════════════════════════════════════════════════════════
            HERO: Workshop opening and interactive 3D cutaway
           ══════════════════════════════════════════════════════════════════ */}
        <section id="hero" className={`pw-chapter pw-hero-section ${params.focus === 'hero' ? 'is-focused' : ''}`}>
          <div className="pw-chapter-inner">
            <div className="pw-story-cover">
              <h1 className="pw-hero-title">سفر به درون کامپیوتر پارسا</h1>
              <ExpandableImage
                src="./illustrations/parsa-and-robot.jpg"
                alt="پارسا پشت کامپیوتر، کنار یک ربات کوچک و یک مکعب آبی روی صفحه"
                width={1199}
                height={1312}
                eager
                hero
              />
              <div className="pw-story-copy">
                <p>پارسا دکمه را زد. چراغ‌ها روشن شدند. پشت شیشه، یک پنکه‌ی کوچک شروع به چرخیدن کرد. تو هم آن را در عکس می‌بینی؟</p>
                <p>این جعبه «کیس» نام دارد. بیا ببینیم داخلش چه خبر است!</p>
                <p>روی صفحه‌ی پارسا یک مکعب آبی می‌بینی؟ تصویرش از نقطه‌های ریز ساخته شده است. تو هم می‌توانی با چند نقطه یک شکل بسازی. «با نقطه‌ها نقاشی کن» را بزن و خانه‌های نقاشی را روشن و خاموش کن.</p>
                <nav className="pw-story-paths" aria-label="خواندن یا بازی کردن">
                  <a className="cover-reading-link" href={'#' + (bookmark?.id || 'part-1')}
                    onClick={event => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      scrollToChapter(bookmark?.id || 'part-1');
                    }}>
                    <BookOpen size={17} aria-hidden="true" />
                    {bookmark ? 'ادامه‌ی ' + bookmark.partLabel + ' · ' + bookmark.navLabel : 'خواندن فصل ۱ · پرش خرگوش'}
                    <ArrowLeft size={15} aria-hidden="true" />
                  </a>
                  <button type="button" ref={coverGameButton} aria-expanded={coverGameOpen} aria-controls="cover-bunny"
                    onClick={() => { setCoverGameStarted(true); setCoverGameOpen(v => !v); }}>
                    <span aria-hidden="true">🐇</span> {coverGameOpen ? 'بستن بازی خرگوش' : coverGameStarted ? 'ادامه‌ی بازی خرگوش' : 'با خرگوش بپر'}
                  </button>
                  <button type="button" onClick={() => scrollToChapter('part-1', 'binary-drawing')}>
                    <span aria-hidden="true">🎨</span> با نقطه‌ها نقاشی کن
                  </button>
                </nav>
              </div>
            </div>

            <div id="cover-bunny" ref={coverGame} hidden={!coverGameOpen}
              onKeyDown={event => {
                if (event.key === 'Escape' && !event.defaultPrevented) closeCoverGame();
              }}>
              {coverGameStarted && <BunnyGame expanded activityId={null} onClose={closeCoverGame} />}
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
                <summary>چطور مدل را بچرخانم و از نزدیک ببینم؟</summary>
                <div className="pw-details-body">
                  <div className="viewer-help">
                    <div>
                      <strong><RotateCw size={17} aria-hidden="true" /> چرخاندن</strong>
                      <span>روی کیس کلیک کن و ماوس را بکش. با یک انگشت هم می‌توانی روی صفحه‌ی لمسی آن را بچرخانی.</span>
                    </div>
                    <div>
                      <strong><ZoomIn size={17} aria-hidden="true" /> نزدیک‌تر دیدن</strong>
                      <span>دکمه‌ی «+» را بزن یا چرخ ماوس را روی مدل بچرخان. روی ترک‌پد یا صفحه‌ی لمسی، دو انگشت را از هم دور کن.</span>
                    </div>
                    <div>
                      <strong><Maximize size={17} aria-hidden="true" /> دیدن کل مدل</strong>
                      <span>خیلی نزدیک شدی؟ «نمای کامل» را بزن تا همه‌ی کیس دوباره در کادر جا شود.</span>
                    </div>
                  </div>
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
              <p>در عکس اول، سه پایهٔ فلزی از بدنهٔ سیاه بیرون آمده‌اند. در مدار چراغِ پایین از ترانزیستوری از همین نوع استفاده می‌کنیم. عکس دوم بخشی از یک تراشهٔ حافظه زیر میکروسکوپ است. در پردازنده هم ترانزیستورها روی خودِ تراشه ساخته می‌شوند. آن‌جا ولتاژِ پایهٔ فرمان تعیین می‌کند که جریان بگذرد یا نگذرد.</p>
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
              <p>در عکس، قابِ جای پردازنده و شیارهای بلند رَم را پیدا کن. بعضی از راه‌های بین آن‌ها داخل لایه‌های بُرد پنهان‌اند. در بازیِ پیام‌ها، امتیاز چهار ستاره در رَم است. ببین پردازنده چطور چهار را می‌گیرد و یکی به آن اضافه می‌کند.</p>
              <BunnyGame lesson="board" />

              <MessageGame />
              <MotherboardRoles />

              <HardwareActivity
                id="activity-motherboard"
                badge="مدل سه‌بعدی"
                title="مادربرد"
                subtitle="یک بخش را انتخاب کن تا جای آن را روی مادربرد ببینی."
                initialViewMode="isolated"
                initialPartId="motherboard"
                showSubExplodeToggle={true}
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
              photoId="cpu-microscope"
            >
              خرگوش به یک ستاره می‌رسد. چه کسی یکی به امتیازش اضافه می‌کند؟ این کار را قطعه‌ای به نام «پردازنده» انجام می‌دهد.
            </ChapterOpening>
            <p>خرگوش بازی را با پنج ستاره شروع می‌کند. عدد بالای بازی را ببین و بپر. اگر به ستاره برسی، پردازنده یکی به عدد قبلی اضافه می‌کند. اگر از کنارش رد شوی، عدد چه می‌شود؟</p>
            <BunnyGame lesson="score" expanded />


            <div className="pw-subsection">
              <h3>نوبت دستور بعدی است</h3>
              <p>پردازنده برای هر دستور سه کار می‌کند. اول دستور را از حافظه می‌گیرد. بعد می‌فهمد چه کاری خواسته شده. سرانجام آن کار را انجام می‌دهد.</p>
              <p>سه بار «قدم بعدی» را بزن تا ۵ ستاره پیدا شوند. سه قدم دیگر برو تا ۴ ستاره‌ی توخالی کنارشان ببینی. پیش از دستور سوم حدس بزن اگر ستاره‌ها دو برابر شوند، چند تا خواهی داشت. کِی این عدد روی نمایشگر می‌آید؟</p>

              <LogicCpuLab
                initialMode="cpu"
                missionSolved={progress.missions.includes('mission-logic-alarm')}
                onMissionComplete={markMissionComplete}
              />

            </div>

            <div className="pw-subsection">
              <h3>زیر کلاهک پردازنده چه می‌بینی؟</h3>
              <p>این سه عکس از مدل پردازنده‌ی توست. اول پشت کلاهک فلزی را ببین. بعد تراشه‌ای را پیدا کن که زیر آن پنهان می‌شود. در عکس آخر قطعه برگشته و جایی را می‌بینی که به مادربرد وصل می‌شود.</p>
              <PartPhotos items={['cpu-lid', 'cpu-die', 'cpu-contacts']} />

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
              alt="نقاشی یک فن کنار ردیف پره‌های فلزی و چند لوله‌ی مسی خمیده"
              caption="در نقاشی، خط‌های آبی راه هوای ورودی را نشان می‌دهند. هوا از میان پره‌ها می‌گذرد و گرما را با خود می‌برد."
            >
              وقتی پردازنده کار می‌کند، گرم می‌شود. روی آن یک خنک‌کننده هست. پنکه‌ی کوچک کنار خنک‌کننده را «فن» می‌نامیم.
            </ChapterOpening>
            <p>فن هوا را از میان پره‌های نازک فلزی می‌گذراند. چرا این همه پره؟ به یک حوله‌ی خیس فکر کن. وقتی آن را باز می‌کنی، هوا به جای بیشتری از پارچه می‌رسد. هر پره دو روی فلزی دارد. هوا از کنار این سطح‌ها می‌گذرد و از فلز گرما می‌گیرد. با دو حوله امتحان کن.</p>
            <CoolingGame />
            <FinCoolingGame />

            <div className="pw-subsection cooler-photo-study">
              <h3 id="cooler-heat-path" data-book-terms="عکس خنک‌کننده خمیر لوله مسی پره فلزی heatpipe heat pipe cooler photos">گرما چطور از پردازنده به هوا می‌رسد؟</h3>
              <p>اول زیرِ یک خنک‌کننده را ببین. همان‌جا روی پردازنده می‌نشیند. دو عکس بعدی پشت و پهلوی یک خنک‌کننده‌ی دیگر را نشان می‌دهند. هر عکس را بزرگ کن و راه گرما را از روی مس تا لای پره‌ها دنبال کن.</p>
              <PartPhotos items={['cooler-base', 'cooler-fins', 'cooler-fan-side']} />
              <p>در مدل، «پایه و خمیر» را بزن و لایه‌ی خاکستری را با عکس اول مقایسه کن. بعد «لوله‌های مسی» را بزن و خمِ یک لوله را تا پره‌های فلزی دنبال کن. در نمای «فن»، پنکه و ورقه‌های فلزیِ پشتش را پیدا کن.</p>
              <HardwareActivity
                id="activity-cooler"
                badge="مدل سه‌بعدی"
                title="خنک‌کننده‌ی پارسا"
                subtitle="قطعه‌ها را از هم باز کن تا جای فن و پره‌های فلزی را ببینی."
                initialViewMode="isolated"
                initialPartId="cpu_cooler"
                showSubExplodeToggle={true}
                subExplodeLabel="باز کردن لایه‌های خنک‌کننده"
                showPartViews={true}
                theme={theme}
              />
              <p>حالا <a id="cooler-to-airflow" href="#cooler-cutaway" onClick={event => {
                if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && window.location.hash !== '#cooler-cutaway') {
                  window.history.replaceState({ ...window.history.state, bookReturnTo: event.currentTarget.id }, '');
                }
              }}>راه باد را در شکل خنک‌کننده ببین</a>. وقتی فن می‌چرخد، پیکان‌های آبی هوای ورودی را نشان می‌دهند. هوایی که از لای پره‌ها گذشته گرم‌تر است. پیکان‌های نارنجی را در آن طرف پیدا کن. سرعت فن را کم و زیاد کن. طول پیکان‌ها چه تغییری می‌کند؟</p>
            </div>

            <div className="pw-subsection">
              <h3 id="cooling-observation" data-book-terms="دماسنج یادداشت دما آزمایش باد دمای پردازنده مقایسه نمودار thermometer temperature chart">قبل و بعد از باد، دما را بسنج</h3>
              <p>«این دما را یادداشت کن» را بزن. حدس بزن اگر فن تندتر بچرخد دماسنج چه عددی نشان می‌دهد. فقط سرعت فن پردازنده را بیشتر کن و چند لحظه صبر کن.</p>
              <p>عدد تازه را کنار یادداشتت ببین. وقتی بازی و تعداد فن‌های کیس را عوض نکرده‌ای، می‌توانی اثر همان یک تغییر را ببینی.</p>
              <ThermalPhysicsLab
                missionSolved={progress.missions.includes('mission-thermal-rescue')}
                onMissionComplete={markMissionComplete}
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
              alt="دو شاخه رم روی یک میز چوبی و یک اس‌اس‌دی در کشوی بالای میز"
              caption="میز برای کار همین حالاست. کشو برای چیزهایی است که بعداً لازم داری."
            >
              وقتی نقاشی می‌کشی، مدادهایت روی میز هستند. وقتی کارت تمام می‌شود، نقاشی را در کشو می‌گذاری. کامپیوتر هم یک جای کار به نام «رَم» و یک جای نگهداری به نام «اس‌اس‌دی» دارد.
            </ChapterOpening>
            <p>پارسا یک نقاشی ذخیره‌شده را باز می‌کند. برنامه یک نسخه از آن را به رم می‌آورد تا پارسا رویش نقاشی کند. وقتی «ذخیره» را می‌زند، شکل‌های تازه‌اش در فایل اس‌اس‌دی هم نوشته می‌شوند. خودت امتحان کن.</p>
            <SavedDrawing />

            <div className="pw-subsection">
              <h3>چقدر جا روی میز رم مانده؟</h3>
              <p>در آزمایش زیر یک برنامه‌ی دیگر باز کن. ببین چند خانه از رم را پُر می‌کند. حالا برقِ بازی را قطع کن. کدام چیزها هنوز در اس‌اس‌دی هستند؟</p>
              <MemoryRaceLab />
            </div>

            <div className="pw-subsection">
              <h3>خرگوش دفعه‌ی بعد از کجا شروع می‌کند؟</h3>
              <p>تا بازی باز است، رم چیزهایی را که بازی لازم دارد نگه می‌دارد. وقتی بازی را ذخیره می‌کنی، نتیجه در اس‌اس‌دی می‌ماند؛ حتی اگر کامپیوتر را خاموش کنی.</p>
              <BunnyGame lesson="memory" />
            </div>

            <div className="pw-subsection">
              <h3 id="memory-parts">رم و اس‌اس‌دی چه شکلی‌اند؟</h3>
              <p>یکی شبیه خط‌کش است و دیگری مثل جعبه‌ای تخت. در عکس‌ها لبه‌ی طلایی رم و جای دو کابل اس‌اس‌دی را پیدا کن. بعد در مدل، رم را بچرخان و همان لبه را ببین.</p>
              <PartPhotos items={['ram', 'ssd']} />

              <HardwareActivity
                id="activity-ram"
                badge="حافظه"
                title="دو تکه رَم"
                subtitle="دو شاخه را از هم جدا کن. بعد جای آن‌ها را کنار پردازنده پیدا کن."
                initialViewMode="isolated"
                initialPartId="ram"
                showSubExplodeToggle={true}
                subExplodeLabel="جدا کردنِ دو شاخهٔ ۱۶ گیگابایتیِ رم"
                showPartViews={true}
                theme={theme}
              />

            </div>

            <div className="pw-subsection">
              <h3 id="storage-inside">نقاشی کجای اس‌اس‌دی می‌ماند؟</h3>
              <p>در عکس اول قابِ یک اس‌اس‌دی را برداشته‌اند تا تراشه‌هایش را ببینی. کنارش یک هارددیسک باز است. کدام‌یک صفحه‌ای دارد که می‌چرخد؟</p>
              <PartPhotos items={['ssd-inside', 'drive']} />
              <HardwareActivity
                id="activity-ssd"
                badge="حافظه"
                title="اس‌اس‌دی"
                subtitle="مدل اس‌اس‌دی خودت را بچرخان. دو جای کابل را روی لبه‌اش پیدا کن."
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
              alt="نقاشی دو دنیای بازی، یکی با دو خط و یک توپ و دیگری با جنگلی رنگی و پرنور"
              caption="کارت گرافیک با نقطه‌های رنگی یک دنیای بازی می‌سازد."
            >
              از نزدیک به صفحه نگاه کن. هر تصویر از نقطه‌های ریز رنگی ساخته شده است. اسم هر نقطه «پیکسل» است. کارت گرافیک رنگ این نقطه‌ها را حساب می‌کند.
            </ChapterOpening>
            <p>به خانه‌های شطرنجی نگاه کن. چند خانه‌ی قرمز کنار هم شکل یک قلب را ساخته‌اند. وقتی قلب راه می‌رود، خانه‌های صفحه سرِ جایشان می‌مانند. رنگ بعضی از آن‌ها عوض می‌شود. خودت یک قدم امتحان کن.</p>
            <PixelHeart />
            <BunnyGame lesson="pixels" />

            <div className="pw-subsection">
              <h3 id="gpu-paint-teams">رنگ کردن چند خانه در یک نوبت</h3>
              <p>یک نقش برای هر دو بوم بکش. روی یکی در هر نوبت یک مداد کار می‌کند و روی دیگری چهار مداد با هم. بعد از چند نوبت بایست و خانه‌های رنگ‌شده را بشمار. کارت گرافیک هم بسیاری از حساب‌های تصویر را هم‌زمان انجام می‌دهد.</p>
              <PainterGame />
            </div>

            <div className="pw-subsection">
              <h3 id="screen-pixels">یک نقطه‌ی زرد از کجا می‌آید؟</h3>
              <p>در عکس اول یک نمایشگر کامل می‌بینی. عکس رنگی را بزرگ کن تا ببینی صفحه از نزدیک چه شکلی دارد. هر پیکسلِ این نوع صفحه سه بخش ریز دارد. یکی نور قرمز نشان می‌دهد، یکی سبز و یکی آبی.</p>
              <PartPhotos items={['monitor', 'pixel']} />
              <p>در «ترکیب سه نور»، «فیروزه‌ای» را بزن. مثل کادر وسط عکس، سبز و آبی پرنورند. حالا «زرد» را بزن. کدام چراغ جای آبی روشن شد؟ نور سبز را کم کن و ببین زرد چه رنگی می‌شود.</p>
              <GpuPixelCanvasLab />
            </div>

            <div className="pw-subsection">
              <h3 id="graphics-card-faces">دو روی کارت گرافیک</h3>
              <p>دو عکس اول، رو و پشت یک کارت واقعی از خانواده‌ی کارت پارسا هستند. در عکس سوم، خنک‌کننده را از کارت دیگری برداشته‌اند. تراشه‌ی تصویر را وسط بُرد پیدا کن. در مدل هم «تراشه و حافظه» را بزن تا زیر پنکه‌ها را ببینی.</p>
              <PartPhotos items={['gpu', 'gpu-back', 'gpu-board']} />

              <HardwareActivity
                id="activity-gpu"
                badge="مدل سه‌بعدی"
                title="کارت گرافیک"
                subtitle="دو فن را پیدا کن. بعد «پشت کارت» را بزن و آن را با عکس مقایسه کن."
                initialViewMode="isolated"
                initialPartId="gpu"
                showPartViews={true}
                theme={theme}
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
              alt="نقاشی پاور بازشده با فن، سیم‌پیچ و دسته‌ی سیم‌های خروجی"
              caption="این تصویر نقاشیِ درون پاور است. پنکه‌اش را پیدا کن."
            >
              قطعه‌ها برای کار کردن برق می‌خواهند. جعبه‌ای به نام «پاور» برق پریز را می‌گیرد و آن را برای قطعه‌های کامپیوتر آماده می‌کند.
            </ChapterOpening>
            <p>سه سوراخِ سرِ سیم را در عکس اول بشمار. در عکس دوم، کنار کلید پاور چه می‌بینی؟ سه تیغه‌ی فلزی! هر تیغه توی یکی از آن سوراخ‌ها جا می‌گیرد. برق از این راه به پاور می‌رسد.</p>
            <PartPhotos compare items={['extpower', 'rear-power-inlet']} />
            <p>ماشین اسباب‌بازی چطور؟ باتری برق موتور آن را می‌دهد. در بازی زیر ببین وقتی باتری را برمی‌داری چه اتفاقی می‌افتد.</p>
            <BatteryCar active={!params.focus || params.focus === 'part-8'} />
            <PowerRoutes />


            <div className="pw-subsection">
              <h3 id="inside-power-supply" data-book-aliases="داخل پاور|ترانس و خازن|بُرد پاور"
                data-book-terms="ترانس خازن منبع تغذیه ولتاژ انرژی transformer capacitor PSU board">نگاهی به درون پاور</h3>
              <p>پاور واقعی را هرگز باز نکن. حتی وقتی از پریز جداست، داخلش می‌تواند برق خطرناک داشته باشد. در مدل روی صفحه می‌توانی با خیال راحت داخلش را ببینی.</p>
              <PartPhotos compare items={['transformer', 'capacitor']} />
              <p>در مدل، «بُرد پاور» را بزن. جعبه‌ی زرد را می‌بینی؟ اسمش ترانس است و به تغییر ولتاژ کمک می‌کند. حالا دنبال چیزی شبیه قوطی بگرد. این خازن است. کمی انرژی نگه می‌دارد و کمک می‌کند برقِ قطعه‌ها یکنواخت بماند.</p>

              <HardwareActivity
                id="activity-psu"
                badge="مدل سه‌بعدی"
                title="پاور"
                subtitle="فن را در مدل پیدا کن."
                initialViewMode="isolated"
                initialPartId="psu"
                showPartViews={true}
                theme={theme}
              />

            </div>

            <div className="pw-subsection">
              <h3 id="cable-photos">کدام سیم برق می‌برد؟</h3>
              <p>ردیف خانه‌های سر هر سیم را ببین. پهن‌ترین سر برای مادربرد است. دو سرِ کوچک‌تر هر دو هشت خانه دارند. یکی برق پردازنده را می‌رساند و دیگری برقِ اضافه‌ی کارت گرافیک را. شکل خانه‌ها و جای گیره‌ی آن‌ها فرق دارد.</p>
              <PartPhotos compare items={['atx', 'eps', 'pcie-power']} />
              <p>اس‌اس‌دی هم دو جای کابل دارد. شیار پهن از پاور برق می‌گیرد. کابل باریک فایل‌ها را بین اس‌اس‌دی و مادربرد جابه‌جا می‌کند. در عکس‌ها سرِ پهن و سرِ باریک را پیدا کن.</p>
              <PartPhotos compare items={['sata-power', 'sata']} />
              <HardwareActivity
                id="activity-cables"
                badge="مدل سه‌بعدی"
                title="سیم‌های داخل کیس"
                subtitle="دو سر هر سیم را پیدا کن."
                initialViewMode="isolated"
                initialPartId="cables"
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
            </div>

            <div className="pw-subsection">
              <h3>چشم ماوس چه می‌بیند؟</h3>
              <p>ماوس را برگردانی، زیرش یک پنجره‌ی کوچک می‌بینی. پشت پنجره یک حسگر است. حسگر پشت سر هم از میز عکس می‌گیرد و عکس‌ها را با هم می‌سنجد. وقتی ماوس را به راست می‌بری، خالِ روی میز در عکس تازه کمی به چپ می‌رود. حسگر از روی همین جابه‌جایی به کامپیوتر خبر می‌دهد که ماوس به راست رفته است.</p>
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
                subtitle="یک درگاه را انتخاب کن تا آن را روی کیس از نزدیک ببینی."
                initialViewMode="assembled"
                initialPartId="case"
                initialCamera={CASE_REAR_VIEW}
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
              <PartPhotos items={['headphones', 'speaker']} />
              <p>داخل هدفون یک صفحه‌ی نازک هست. با رسیدن پیام برقی، این صفحه می‌لرزد. هوای کنارش هم می‌لرزد و تو صدا را می‌شنوی.</p>
              <p>دستت را آرام روی گلویت بگذار و بگو «آآآ». لرزش را حس می‌کنی؟ در هدفون هم چیزی باید بلرزد تا صدا درست شود. در بازی صدا، دو نت مختلف را امتحان کن. برای نت زیرتر، لرزش‌ها تندترند و شکل موج روی صفحه فشرده‌تر دیده می‌شود.</p>

              <ExpandableImage
                src="./illustrations/parsa-sound-workshop.jpg"
                alt="پارسا با پیراهن مشکی و زرد کنار هدفون نشسته است. موج‌های صدا از صفحه‌ی هدفون به گوش او می‌رسند."
                caption="لرزش از هدفون به هوا و از هوا به گوش تو می‌رسد."
              />

              <SoundWaveSynthesizer />
            </div>

            <div className="pw-subsection">
              <h3 id="mic-to-speaker">صدای من چطور وارد کامپیوتر می‌شود؟</h3>
              <p>وقتی «سلام» می‌گویی، هوای کنار دهانت می‌لرزد. این لرزش به صفحه‌ی ریزِ میکروفون می‌رسد. میکروفون آن را به پیام برقی تبدیل می‌کند. برای ضبط، مدارِ صدا بارها این پیام را اندازه می‌گیرد و عددها را به کامپیوتر می‌دهد.</p>
              <PartPhotos items={['mic', 'dac']} />
              <p>موقع پخش، راه برعکس می‌شود. مدار صدا عددها را می‌خواند و برای بلندگو پیام برقی می‌سازد. در بازی زیر بلندیِ صدایی را که ضبط شده در طولِ دو ثانیه می‌بینی.</p>
              <SoundPostcard />
            </div>

            {/* 9.4 How PC Connects to the Internet + Live Packet Lab */}
            <div className="pw-subsection">
              <h3 id="message-journey" data-book-aliases="سفر یک سلام|شبکه‌ی خانه و اینترنت"
                data-book-terms="پیام محلی شبکه روتر بازی دو نفره local network internet">سفر یک «سلام»</h3>
              <p>وقتی دو دستگاه می‌توانند برای هم پیام بفرستند، یک شبکه داریم. پارسا و دوستش می‌توانند در خانه به یک وای‌فای وصل شوند و با هم خرگوش‌بازی کنند. وقتی خرگوش پارسا می‌پرد، خبر پرش تا دستگاه دوستش می‌رود. برای این بازیِ محلی، خبر از خانه بیرون نمی‌رود.</p>
              <NetworkBunny />
              <p>حالا اگر دوستش در شهر دیگری باشد چه؟ اینترنت شبکه‌ها را به هم وصل می‌کند. قدم اولِ پیام از گوشی پارسا شاید با وای‌فای تا روتر خانه باشد، یا با موج رادیویی تا دکل موبایل. از آنجا شاید پیام با نور در کابل فیبر تا شهر دوستش برود. در جایی دور از شهر هم یک آنتن می‌تواند پیام را به ماهواره بفرستد تا از آسمان به یک ایستگاه زمینی برسد.</p>
              <p>یک عکس بزرگ را چطور می‌فرستیم؟ در بازیِ پاکت‌ها، تکه‌های عکس را بفرست و ببین چطور دوباره کنار هم می‌نشینند. دستگاه‌ها هم می‌توانند داده را به تکه‌های کوچک‌تری به نام «بسته» تقسیم کنند.</p>
              <EnvelopeGame />

              <p>یکی از این عکس‌ها را بزن. در بازی یک «سلام» از خودت بنویس و بفرست. حالا همان سلام را از یک راه دیگر بفرست. پیام این بار از کجاها می‌گذرد؟</p>
              <MessageRouteExamples />
              <InternetPacketLab />

              <ExpandableImage
                src="./illustrations/concept_internet_journey.jpg?v=2"
                alt="در نقاشی، خطی روشن از خانه تا ساحل می‌رود و از زیر آب به ساحل دیگر می‌رسد."
                caption="خط روشنِ نقاشی را از یک ساحل تا ساحل دیگر دنبال کن. کابل واقعی روی کف دریا قرار می‌گیرد و نزدیک ساحل گاهی زیرِ شن می‌ماند. چشمک‌های نور از درونِ تارهای شیشه‌ایِ کابل می‌گذرند."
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
              onNavigate={scrollToChapter}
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

function readParams() {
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
