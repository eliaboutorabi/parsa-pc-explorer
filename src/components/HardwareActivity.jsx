import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Layers,
  RotateCcw,
  DoorOpen,
  Eye,
  EyeOff,
  Cpu,
  Cable,
  Sparkles,
  Microscope,
  LayoutGrid,
  X,
  LocateFixed,
} from 'lucide-react';
import PartPhotos from './PartPhotos';
import PCScene3D from './PCScene3D';
import { PC_PARTS, SUBPART_DETAILS } from '../data/pcEducationData';

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="pw-3d-placeholder">
          <span>نمایشگرِ سه‌بعدی در این مرورگر موقتاً در دسترس نیست (نیاز به WebGL).</span>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Refined, museum-grade inline 3D Hardware Inspection Stage.
 * Uses IntersectionObserver to mount WebGL smoothly near the viewport.
 */
export default function HardwareActivity({
  id,
  title,
  subtitle,
  badge = 'آزمایشگاهِ سه‌بعدیِ زنده',
  kind = 'activity',
  initialViewMode = 'assembled',
  initialPartId = null,
  initialExplodeAmount = 0,
  initialSubExplode = false,
  initialHideCase = false,
  initialDoorOpen = false,
  initialSocketOpen = false,
  initialCablesUnplugged = false,
  showExplosionSlider = false,
  showSubExplodeToggle = false,
  showPartViews = false,
  showCaseControls = false,
  showSubpartPills = true,
  subExplodeLabel = 'باز کردنِ لایه‌های درونی',
  initialCamera = null,
  theme = 'dark',
  eager = false,
}) {
  const rootRef = useRef(null);
  const [isVisible, setIsVisible] = useState(eager);

  const [viewMode, setViewMode] = useState(initialViewMode);
  const [selectedPartId, setSelectedPartId] = useState(initialPartId);
  const [selectedSubpartId, setSelectedSubpartId] = useState(null);
  const [explodeAmount, setExplodeAmount] = useState(initialExplodeAmount);
  const [subExplode, setSubExplode] = useState(initialSubExplode);
  const [hideCaseShell, setHideCaseShell] = useState(initialHideCase);
  const [doorOpen, setDoorOpen] = useState(initialDoorOpen);
  const [socketOpen, setSocketOpen] = useState(initialSocketOpen);
  const [cablesUnplugged, setCablesUnplugged] = useState(initialCablesUnplugged);
  const [fansSpinning] = useState(true);
  const [fanSpeedMultiplier] = useState(1.2);
  const [rgbEnabled, setRgbEnabled] = useState(true);
  const [resetView, setResetView] = useState(0);
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [customCamera, setCustomCamera] = useState(initialCamera);

  useEffect(() => {
    if (eager) {
      setIsVisible(true);
      return;
    }
    const el = rootRef.current;
    if (!el) return;

    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            setIsVisible(entry.isIntersecting);
          });
        },
        { rootMargin: '280px 0px' }
      );
      observer.observe(el);
    } else {
      setIsVisible(true);
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, [eager]);

  const currentPart = PC_PARTS.find((p) => p.id === selectedPartId) || null;
  const currentSubpart = selectedSubpartId
    ? SUBPART_DETAILS[selectedSubpartId]
    : null;

  const handleReset = () => {
    setResetView((n) => n + 1);
    setViewMode(initialViewMode);
    setSelectedPartId(initialPartId);
    setSelectedSubpartId(null);
    setExplodeAmount(initialExplodeAmount);
    setSubExplode(initialSubExplode);
    setHideCaseShell(initialHideCase);
    setDoorOpen(initialDoorOpen);
    setSocketOpen(initialSocketOpen);
    setCablesUnplugged(initialCablesUnplugged);
    setRgbEnabled(true);
    setActiveViewIdx(0);
    setCustomCamera(initialCamera);
  };

  const handleSelectViewPreset = (idx, v) => {
    setActiveViewIdx(idx);
    setSelectedSubpartId(null);
    if (v.id === 'inCase' || v.inCase) {
      setViewMode('inCase');
      setSubExplode(false);
      setDoorOpen(true);
      setCustomCamera({ pos: v.pos, target: v.target });
    } else {
      setViewMode('isolated');
      setCustomCamera({ pos: v.pos, target: v.target });
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !currentPart?.views) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('incase') === '1') {
      const idx = currentPart.views.findIndex(
        (v) => v.id === 'inCase' || v.inCase
      );
      if (idx >= 0) {
        const v = currentPart.views[idx];
        setActiveViewIdx(idx);
        setViewMode('inCase');
        setSubExplode(false);
        setDoorOpen(true);
        setCustomCamera({ pos: v.pos, target: v.target });
      }
    }
  }, [currentPart?.id]);

  const handleGridPartSelect = (partId) => {
    setSelectedPartId(partId);
    setSelectedSubpartId(null);
    setActiveViewIdx(0);
    setCustomCamera(null);
    setSubExplode(false);
    setViewMode('isolated');
  };

  const handleToggleSocket = () => {
    setSocketOpen((prev) => {
      const next = !prev;
      if (next) {
        setDoorOpen(true);
        setCustomCamera(null);
      }
      return next;
    });
  };

  const cleanSubLabel = subExplodeLabel.replace(/^[^\u0600-\u06FFa-zA-Z0-9]+/, '').trim();

  return (
    <div
      ref={rootRef}
      id={id}
      className={`pw-3d-card ${kind === 'challenge' ? 'is-challenge' : ''}`}
    >
      <div className="viewer-shell">
        <div className="pw-3d-header">
          <div className="pw-3d-title-wrap">
            <span className="pw-3d-badge">
              <Box size={13} aria-hidden="true" />
              <span>{badge}</span>
            </span>
            <strong className="pw-3d-title">
              {initialViewMode === 'grid' && viewMode === 'isolated' && currentPart
                ? `${currentPart.shortName} (${currentPart.modelName})`
                : title}
            </strong>
            {subtitle && (
              <span className="pw-3d-sub">
                {initialViewMode === 'grid' && viewMode === 'isolated' && currentPart
                  ? currentPart.kidTitle
                  : subtitle}
              </span>
            )}
          </div>

          <div className="pw-3d-actions">
            {viewMode !== 'grid' && initialViewMode === 'grid' && (
              <button
                type="button"
                className="pw-pill-btn is-accent"
                onClick={() => {
                  setViewMode('grid');
                  setSelectedPartId(null);
                  setSelectedSubpartId(null);
                  setSubExplode(false);
                  setCustomCamera(null);
                }}
              >
                <LayoutGrid size={13} aria-hidden="true" />
                <span>بازگشت به میزِ ۱۰ قطعه</span>
              </button>
            )}
            <button
              type="button"
              className="pw-ghost-btn"
              onClick={handleReset}
              title="بازنشانی نمای سه‌بعدی"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>بازنشانی</span>
            </button>
          </div>
        </div>

        {/* Clean Compact Control Strip */}
        {(showExplosionSlider ||
          showSubExplodeToggle ||
          showCaseControls ||
          (showPartViews && currentPart?.views) ||
          (showSubpartPills && currentPart?.subparts?.length > 0)) && (
          <div className="pw-3d-toolbar">
            {showExplosionSlider && (
              <div className="pw-explode-row">
                <button
                  type="button"
                  className={`pw-primary-btn ${explodeAmount > 0.5 ? 'is-alt' : ''}`}
                  onClick={() => {
                    setCustomCamera(null);
                    setExplodeAmount(explodeAmount > 0.5 ? 0 : 1);
                  }}
                >
                  <Layers size={14} aria-hidden="true" />
                  <span>
                    {explodeAmount > 0.5
                      ? 'قطعه‌ها را کنار هم بگذار'
                      : 'قطعه‌ها را از هم جدا کن'}
                  </span>
                </button>

                <label className="pw-explode-slider">
                  <span>باز شدنِ لایه‌ها:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={explodeAmount}
                    onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                    className="pw-range"
                  />
                  <strong className="pw-tabular">
                    {Math.round(explodeAmount * 100)}٪
                  </strong>
                </label>
              </div>
            )}

            {showCaseControls && (
              <div className="pw-pill-row">
                <button
                  type="button"
                  className={`pw-pill-btn ${doorOpen ? 'is-active' : ''}`}
                  onClick={() => setDoorOpen((v) => !v)}
                >
                  <DoorOpen size={13} aria-hidden="true" />
                  <span>{doorOpen ? 'بستنِ درِ شیشه‌ای' : 'باز کردن در شیشه‌ای'}</span>
                </button>
                <button
                  type="button"
                  className={`pw-pill-btn ${hideCaseShell ? 'is-active' : ''}`}
                  onClick={() => setHideCaseShell((v) => !v)}
                >
                  {hideCaseShell ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span>{hideCaseShell ? 'نمایشِ قابِ کیس' : 'مخفی کردنِ قابِ کیس'}</span>
                </button>
                <button
                  type="button"
                  className={`pw-pill-btn ${socketOpen ? 'is-active' : ''}`}
                  onClick={handleToggleSocket}
                >
                  <Cpu size={13} aria-hidden="true" />
                  <span>{socketOpen ? 'بستنِ سوکتِ CPU' : 'باز کردنِ سوکتِ CPU'}</span>
                </button>
                <button
                  type="button"
                  className={`pw-pill-btn ${cablesUnplugged ? 'is-active' : ''}`}
                  onClick={() => setCablesUnplugged((v) => !v)}
                >
                  <Cable size={13} aria-hidden="true" />
                  <span>{cablesUnplugged ? 'وصل کردنِ کابل‌ها' : 'جدا کردنِ سوکت‌ها'}</span>
                </button>
                <button
                  type="button"
                  className={`pw-pill-btn ${rgbEnabled ? 'is-active' : ''}`}
                  aria-pressed={rgbEnabled}
                  onClick={() => setRgbEnabled((v) => !v)}
                >
                  <Sparkles size={13} aria-hidden="true" />
                  <span>{rgbEnabled ? 'نورِ فن‌ها: روشن' : 'نورِ فن‌ها: خاموش'}</span>
                </button>
              </div>
            )}

            {(showSubExplodeToggle || (showPartViews && currentPart?.views)) &&
              viewMode !== 'grid' && (
                <div className="pw-3d-split-row">
                  {showSubExplodeToggle && (
                    <button
                      type="button"
                      className={`pw-pill-btn ${subExplode ? 'is-active' : 'is-accent'}`}
                      onClick={() => {
                        if (viewMode !== 'isolated') {
                          setViewMode('isolated');
                          setActiveViewIdx(0);
                          setCustomCamera(null);
                        }
                        setSubExplode((v) => !v);
                      }}
                    >
                      <Layers size={13} aria-hidden="true" />
                      <span>
                        {subExplode ? 'بستنِ لایه‌های درونی' : cleanSubLabel}
                      </span>
                    </button>
                  )}

                  {showPartViews && currentPart?.views && (
                    <div className="pw-seg-tabs is-compact">
                      {currentPart.views.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          className={`pw-seg-tab ${activeViewIdx === idx ? 'is-active' : ''}`}
                          onClick={() => handleSelectViewPreset(idx, v)}
                        >
                          {v.id === 'inCase' && (
                            <LocateFixed size={12} aria-hidden="true" />
                          )}
                          <span>{idx + 1}. {v.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

            {showSubpartPills &&
              currentPart?.subparts?.length > 0 &&
              viewMode !== 'grid' && (
                <div className="pw-subpart-strip">
                  <span className="pw-subpart-label">
                    <Microscope size={13} aria-hidden="true" />
                    <span>ذره‌بینِ جزئیات:</span>
                  </span>
                  <div className="pw-pill-row">
                    {currentPart.subparts.map((sp) => {
                      const isSubActive = selectedSubpartId === sp.id;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          className={`pw-pill-btn ${isSubActive ? 'is-active' : ''}`}
                          onClick={() => {
                            const next = isSubActive ? null : sp.id;
                            setSelectedSubpartId(next);
                            if (next) {
                              setCustomCamera(null);
                            } else {
                              setCustomCamera(initialCamera);
                            }
                          }}
                        >
                          <span>{sp.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
          </div>
        )}

        {/* 3D Viewport */}
        <div className="pw-3d-stage">
          {isVisible ? (
            <SceneErrorBoundary>
              <PCScene3D
                resetView={resetView}
                selectedPartId={selectedPartId}
                selectedSubpartId={selectedSubpartId}
                onSelectPart={handleGridPartSelect}
                onSelectSubpart={setSelectedSubpartId}
                exploded={explodeAmount > 0.85}
                explodeAmount={explodeAmount}
                subExplode={subExplode}
                fansSpinning={fansSpinning}
                fanSpeedMultiplier={fanSpeedMultiplier}
                rgbEnabled={rgbEnabled}
                doorOpen={doorOpen}
                cablesUnplugged={cablesUnplugged}
                socketOpen={socketOpen}
                hideCaseShell={hideCaseShell}
                viewMode={viewMode}
                customCamera={customCamera}
                theme={theme}
              />
            </SceneErrorBoundary>
          ) : (
            <div className="pw-3d-placeholder">
              <span>در حالِ آماده‌سازیِ صحنهٔ سه‌بعدی...</span>
            </div>
          )}

          <div className="viewer-annotations">
            {currentSubpart && (
              <div className="pw-subpart-callout">
                <div className="pw-subpart-callout-hdr">
                  <strong>{currentSubpart.title}</strong>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubpartId(null);
                      setCustomCamera(initialCamera);
                    }}
                    className="pw-icon-btn"
                    aria-label="بستن توضیح"
                  >
                    <X size={15} />
                  </button>
                </div>
                <p>{currentSubpart.description}</p>
                {currentSubpart.funFact && (
                  <div className="pw-subpart-fact">{currentSubpart.funFact}</div>
                )}
              </div>
            )}

            {/* Subtle Bottom HUD */}
            <div className="pw-3d-hud-foot">
              <span>برای چرخاندن بکش؛ برای نزدیک شدن + را بزن.</span>
              {explodeAmount > 0.05 && (
                <span className="pw-hud-status">
                  نمای انفجاریِ لایه‌لایه ({Math.round(explodeAmount * 100)}٪ — ۶۵ زیرمجموعه و ۴۶۸ قطعه)
                </span>
              )}
              {socketOpen && explodeAmount <= 0.05 && (
                <span className="pw-hud-status">
                  قفلِ سوکتِ LGA1700 باز شد تا ۱۷۰۰ پینِ طلایی دیده شوند
                </span>
              )}
              {viewMode === 'inCase' && currentPart && (
                <span className="pw-hud-status">
                  نمای پرتوِ ایکس (X-Ray): {currentPart.shortName} با خطِ درخشان در جای واقعی‌اش داخلِ کیس
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      {currentSubpart && <PartPhotos items={currentSubpart.photos} />}
    </div>
  );
}
