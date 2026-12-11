import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Box,
  Layers,
  RotateCcw,
  DoorOpen,
  Eye,
  EyeOff,
  Cpu,
  Cable,
  Microscope,
  LayoutGrid,
  X,
  LocateFixed,
} from 'lucide-react';
import PartPhotos from './PartPhotos';
import { partName } from './PartReference';
import PCScene3D from './LazyPCScene';
import { PC_PARTS, SUBPART_DETAILS } from '../data/pcEducationData';

import FanControls, { defaultFanMotion, useFanMotion } from './FanControls';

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
}) {
  const shellRef = useRef(null);
  const nextFocus = useRef(null);
  const focusOnMount = useCallback(button => {
    if (button && button.dataset.focusKey === nextFocus.current) {
      nextFocus.current = null;
      button.focus({ preventScroll: true });
    }
  }, []);
  const partsTable = initialViewMode === 'grid';
  const [sceneState, setSceneState] = useState('outside');

  const [viewMode, setViewMode] = useState(initialViewMode);
  const [selectedPartId, setSelectedPartId] = useState(initialPartId);
  const [selectedSubpartId, setSelectedSubpartId] = useState(null);
  const [explodeAmount, setExplodeAmount] = useState(initialExplodeAmount);
  const [subExplode, setSubExplode] = useState(initialSubExplode);
  const [hideCaseShell, setHideCaseShell] = useState(initialHideCase);
  const [doorOpen, setDoorOpen] = useState(initialDoorOpen);
  const [socketOpen, setSocketOpen] = useState(initialSocketOpen);
  const [cablesUnplugged, setCablesUnplugged] = useState(initialCablesUnplugged);
  const [fansSpinning, setFansSpinning] = useFanMotion();
  const [fanSpeedMultiplier] = useState(1.2);
  const [rgbEnabled, setRgbEnabled] = useState(true);
  const [resetView, setResetView] = useState(0);
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const defaultCamera = initialCamera ?? (
    ['motherboard', 'cpu', 'cpu_cooler', 'ram', 'ssd', 'gpu', 'psu', 'cables'].includes(initialPartId) && initialViewMode === 'isolated'
      ? PC_PARTS.find(part => part.id === initialPartId)?.views?.[0]
      : null
  );
  const [customCamera, setCustomCamera] = useState(defaultCamera);
  // A hand-set view belongs to this inspection. A new preset or Reset starts
  // with its own camera even if the previous canvas has already been released.
  const cameraBookmark = useMemo(() => React.createRef(), [
    viewMode, selectedPartId, selectedSubpartId, customCamera, socketOpen, subExplode, resetView,
  ]);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSceneState('visible');
      return;
    }
    const header = document.querySelector('.pw-header');
    const book = shell.closest('main');
    let nearby = false;
    let onscreen = false;
    let viewport;
    let top;
    function update() {
      setSceneState(previous => {
        if (onscreen && !book?.inert && !document.hidden) return 'visible';
        return nearby && previous !== 'outside' ? 'paused' : 'outside';
      });
    }
    // Keep an already opened model warm around the viewport, without starting
    // an unseen model behind the book's fixed header.
    const warm = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      update();
    }, { rootMargin: '120px 0px' });
    warm.observe(shell);
    function trackHeader() {
      const height = header?.getBoundingClientRect().height ?? 0;
      if (top === height) return;
      top = height;
      viewport?.disconnect();
      viewport = new IntersectionObserver(([entry]) => {
        onscreen = entry.isIntersecting && entry.intersectionRatio > 0;
        update();
      }, { rootMargin: `-${height}px 0px 0px`, threshold: Number.EPSILON });
      viewport.observe(shell);
    }
    trackHeader();
    const resize = new ResizeObserver(trackHeader);
    if (header) resize.observe(header);
    const cover = new MutationObserver(update);
    if (book) cover.observe(book, { attributes: true, attributeFilter: ['inert'] });
    document.addEventListener('visibilitychange', update);
    return () => {
      viewport.disconnect();
      warm.disconnect();
      resize.disconnect();
      cover.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const currentPart = PC_PARTS.find((p) => p.id === selectedPartId) || null;
  const hasLayersView = currentPart?.views?.some(view => view.id === 'layers');
  const showLayerButton = showSubExplodeToggle && !hasLayersView && currentPart?.id !== 'cables';
  const currentSubpart = selectedSubpartId
    ? SUBPART_DETAILS[selectedSubpartId]
    : null;

  const detailPhotos = currentSubpart?.photos ?? (viewMode === 'isolated' ? customCamera?.photos : null);
  const isPortDetail = currentSubpart?.parentPartId === 'case';
  const isBoardDetail = currentSubpart?.parentPartId === 'motherboard';
  const beneathModel = isPortDetail || isBoardDetail || currentSubpart?.parentPartId === 'cpu';
  const fanHasLights = selectedPartId === 'cpu_cooler' || selectedPartId === 'case_fans';
  const psuFanVisible = selectedPartId === 'psu' && !customCamera?.hideMeshes?.includes('PSU_Internal_120mm_Fan');
  const inspectingFan = fanHasLights || selectedPartId === 'gpu' || psuFanVisible;
  const inspectingPart = partsTable && viewMode !== 'grid' && currentPart;

  const handleReset = () => {
    if (inspectingPart) nextFocus.current = currentPart.id;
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
    setFansSpinning(defaultFanMotion());
    setActiveViewIdx(0);
    setCustomCamera(defaultCamera);
  };

  const handleSelectViewPreset = (idx, v) => {
    setActiveViewIdx(idx);
    if (selectedPartId === 'cables') setCablesUnplugged(false);
    setSelectedSubpartId(null);
    if (v.assembled) {
      setViewMode('assembled');
      setSubExplode(false);
      setCustomCamera(v);
    } else if (v.id === 'inCase' || v.inCase) {
      setViewMode('inCase');
      if (selectedPartId === 'motherboard') setSocketOpen(false);
      setSubExplode(false);
      setDoorOpen(true);
      setCustomCamera({ ...v });
    } else {
      if (hasLayersView || selectedPartId === 'cpu') setSubExplode(v.id === 'layers');
      setViewMode('isolated');
      setCustomCamera({ ...v });
    }
  };

  const activeDetailButton = useRef(null);

  const closeDetail = () => {
    setSelectedSubpartId(null);
    if ((partsTable && isPortDetail) || isBoardDetail) handleSelectViewPreset(activeViewIdx, currentPart.views[activeViewIdx]);
    else if (currentSubpart?.viewId) {
      handleSelectViewPreset(activeViewIdx, currentPart.views[activeViewIdx]);
      setSubExplode(false);
    } else setCustomCamera(defaultCamera);
    activeDetailButton.current?.focus({ preventScroll: true });
  };

  const selectDetail = (id, button) => {
    activeDetailButton.current = button;
    if (selectedSubpartId === id) {
      closeDetail();
      return;
    }
    const detail = SUBPART_DETAILS[id];
    const viewIndex = currentPart.views?.findIndex(view => view.id === detail.viewId) ?? -1;
    if (detail.parentPartId === 'case') {
      // The sockets belong to the boards inside the case, not to its metal shell.
      setViewMode('assembled');
      setSubExplode(false);
      setCustomCamera({ pos: detail.cameraPos, target: detail.cameraTarget, pins: detail.pins });
    } else if (detail.parentPartId === 'motherboard') {
      setViewMode('isolated');
      if (detail.autoOpenSocket) setSocketOpen(true);
      setCustomCamera({ pos: detail.cameraPos, target: detail.cameraTarget, pins: detail.pins });
    } else if (viewIndex >= 0) {
      const view = currentPart.views[viewIndex];
      handleSelectViewPreset(viewIndex, { ...view, ...(detail.cameraPos && { pos: detail.cameraPos, target: detail.cameraTarget }), pins: detail.pins });
      setSubExplode(Boolean(detail.openLayers));
    } else {
      setCustomCamera(null);
    }
    setSelectedSubpartId(id);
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
    if (selectedPartId === 'cables') setCablesUnplugged(false);
        setViewMode('inCase');
        setSubExplode(false);
        setDoorOpen(true);
        setCustomCamera({ ...v });
      }
    }
  }, [currentPart?.id]);

  const handleGridPartSelect = (partId) => {
    const firstView = PC_PARTS.find(part => part.id === partId)?.views?.[0];
    nextFocus.current = 'part-view';
    setSelectedPartId(partId);
    setSelectedSubpartId(null);
    setActiveViewIdx(0);
    setCustomCamera(firstView ?? null);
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

  const setSpread = (value) => {
    setCustomCamera(null);
    setExplodeAmount(value);
  };

  const spreadPercent = Math.round(explodeAmount * 100).toLocaleString('fa-IR') + '٪';
  const cleanSubLabel = subExplodeLabel.replace(/^[^\u0600-\u06FFa-zA-Z0-9]+/, '').trim();
  let layerButtonLabel = subExplode ? 'بستنِ لایه‌های درونی' : cleanSubLabel;
  if (selectedPartId === 'motherboard') layerButtonLabel = socketOpen ? 'بستن قاب سوکت' : 'باز کردن قاب سوکت';
  if (selectedPartId === 'ram') layerButtonLabel = subExplode ? 'نزدیک‌تر' : 'فاصلهٔ بیشتر';
  if (selectedPartId === 'ssd' && subExplode) layerButtonLabel = 'بستن پیچ‌ها';

  const orbitHint = 'برای چرخاندن، مدل را بکش.';
  let viewHint = orbitHint;
  if (viewMode === 'inCase') {
    viewHint = selectedPartId === 'cpu' ? 'خنک‌کننده پنهان شده تا پردازنده را ببینی.' : 'بقیهٔ قطعه‌ها شفاف شده‌اند.';
  } else if (viewMode === 'isolated' && currentPart?.views?.[activeViewIdx]?.hint) {
    viewHint = currentPart.views[activeViewIdx].hint;
  } else if (viewMode === 'isolated' && currentPart?.views?.[activeViewIdx]?.id === 'side') {
    if (selectedPartId === 'psu') viewHint = 'قاب مدل کنار رفته تا بتوانی فن را ببینی.';
    if (selectedPartId === 'gpu') viewHint = 'سه درگاه دیسپلی‌پورت و یک درگاه HDMI برای وصل کردن نمایشگر اینجاست.';
    if (selectedPartId === 'ssd') viewHint = 'جای باریک‌تر برای داده است (۷ تیغه). جای پهن‌تر برای برق است (۱۵ تیغه).';
    if (selectedPartId === 'ram') viewHint = 'روی هر طرف رم ۱۴۴ نوار طلایی هست. شکاف روی لبه را پیدا کن.';
  }

  const captionBelow = viewMode === 'isolated' && viewHint !== orbitHint;

  const detailPanel = currentSubpart && (
    <div className={beneathModel ? 'hardware-detail-description' : 'pw-subpart-callout'}>
      <div className="pw-subpart-callout-hdr">
        <strong>{currentSubpart.title}</strong>
        <button
          type="button"
          onClick={closeDetail}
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
  );

  return (
    <div
      id={id}
      data-book-model={title}
      className={`pw-3d-card ${partsTable ? 'parts-table' : ''} ${kind === 'challenge' ? 'is-challenge' : ''}`}
    >
      <div className="viewer-shell" ref={shellRef}>
        <div className="pw-3d-header">
          <div className="pw-3d-title-wrap">
            <span className="pw-3d-badge">
              <Box size={13} aria-hidden="true" />
              <span>{badge}</span>
            </span>
            <strong className="pw-3d-title">
              {inspectingPart ? partName(currentPart.id) : title}
            </strong>
            {subtitle && (
              <span className="pw-3d-sub">
                {inspectingPart ? <bdi dir="ltr">{currentPart.modelName}</bdi> : subtitle}
              </span>
            )}
          </div>

          <div className="pw-3d-actions">
            {inspectingPart ? (
              <button
                type="button"
                className="pw-pill-btn is-accent"
                onClick={handleReset}
              >
                <LayoutGrid size={13} aria-hidden="true" />
                <span>بازگشت به میزِ ۱۰ قطعه</span>
              </button>
            ) : (
              <button
                type="button"
                className="pw-ghost-btn"
                onClick={handleReset}
                title="بازنشانی نمای سه‌بعدی"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>بازنشانی</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Compact Control Strip */}
        {(showExplosionSlider ||
          (showLayerButton && viewMode !== 'grid') ||
          showCaseControls ||
          (showPartViews && currentPart?.views) ||
          (showSubpartPills && currentPart?.subparts?.length > 0)) && (
          <div className="pw-3d-toolbar">
            {showExplosionSlider && (
              <div className="pw-explode-row">
                <div className="spread-presets" role="group" aria-label="حالت قطعه‌ها">
                  <button type="button" aria-pressed={explodeAmount === 0} onClick={() => setSpread(0)}>
                    <Box size={14} aria-hidden="true" /> کنار هم
                  </button>
                  <button type="button" aria-pressed={explodeAmount === 1} onClick={() => setSpread(1)}>
                    <Layers size={14} aria-hidden="true" /> جدا از هم
                  </button>
                </div>

                <label className="pw-explode-slider">
                  <span>فاصله‌ی قطعه‌ها</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={explodeAmount}
                    aria-valuetext={spreadPercent}
                    onChange={(e) => setSpread(e.target.valueAsNumber)}
                    className="pw-range"
                  />
                  <strong className="pw-tabular" aria-hidden="true">
                    {spreadPercent}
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
                <FanControls lit={rgbEnabled} onLight={setRgbEnabled} spinning={fansSpinning} onSpin={setFansSpinning} />
              </div>
            )}

            {selectedPartId === 'cables' && viewMode === 'inCase' && !showCaseControls && (
              <div className="pw-pill-row">
                <button type="button" className={`pw-pill-btn ${cablesUnplugged ? 'is-active' : ''}`}
                  aria-pressed={cablesUnplugged} onClick={() => setCablesUnplugged(value => !value)}>
                  <Cable size={14} aria-hidden="true" />
                  <span>{cablesUnplugged ? 'وصل کردن سرِ کابل‌ها' : 'جدا کردن سرِ کابل‌ها'}</span>
                </button>
              </div>
            )}
            {inspectingFan && !showCaseControls && (
              <div className="pw-pill-row" role="group" aria-label="کنترل فن">
                <FanControls lit={rgbEnabled} onLight={fanHasLights ? setRgbEnabled : undefined}
                  spinning={fansSpinning} onSpin={setFansSpinning} />
              </div>
            )}

            {(showLayerButton || (showPartViews && currentPart?.views)) &&
              viewMode !== 'grid' && (
                <div className="pw-3d-split-row">
                  {showLayerButton && (
                    <button
                      type="button"
                      className={`pw-pill-btn ${(selectedPartId === 'motherboard' ? socketOpen : subExplode) ? 'is-active' : 'is-accent'}`}
                      aria-pressed={selectedPartId === 'motherboard' ? socketOpen : subExplode}
                      onClick={event => {
                        if (selectedPartId === 'cpu') {
                          if (subExplode) {
                            handleSelectViewPreset(activeViewIdx, currentPart.views[activeViewIdx]);
                          } else {
                            selectDetail('cpu_substrate', event.currentTarget);
                          }
                          return;
                        }
                        if (viewMode !== 'isolated') {
                          setViewMode('isolated');
                          setActiveViewIdx(0);
                          setCustomCamera(null);
                        }
                        if (selectedPartId === 'motherboard') {
                          setSocketOpen(open => !open);
                        } else {
                          setSelectedSubpartId(null);
                          setSubExplode(open => !open);
                        }
                      }}
                    >
                      <Layers size={13} aria-hidden="true" />
                      <span>
                        {layerButtonLabel}
                      </span>
                    </button>
                  )}

                  {showPartViews && currentPart?.views && (
                    <div className="pw-seg-tabs is-compact">
                      {currentPart.views.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          data-view={v.id}
                          data-focus-key="part-view"
                          ref={partsTable && activeViewIdx === idx ? focusOnMount : undefined}
                          aria-pressed={!beneathModel && activeViewIdx === idx}
                          title={v.label}
                          className={`pw-seg-tab ${!beneathModel && activeViewIdx === idx ? 'is-active' : ''}`}
                          onClick={() => handleSelectViewPreset(idx, v)}
                        >
                          {v.id === 'inCase' && (
                            <LocateFixed size={12} aria-hidden="true" />
                          )}
                          <span>{partsTable || inspectingFan || ['motherboard', 'cpu', 'ram', 'ssd', 'gpu', 'psu', 'cables'].includes(selectedPartId)
                            ? (v.id === 'inCase' && currentPart.id !== 'case' ? 'داخل کیس' : v.label.replace(/^نمای[ ِ]+/u, '').split(' (')[0])
                            : `${idx + 1}. ${v.label}`}</span>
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
                    <span>{currentPart.id === 'case' ? 'درگاه‌ها' : 'ذره‌بینِ جزئیات'}</span>
                  </span>
                  <div className="pw-pill-row">
                    {currentPart.subparts.map((sp) => {
                      const isSubActive = selectedSubpartId === sp.id;
                      return (
                        <button
                          key={sp.id}
                          type="button"
                          className={`pw-pill-btn ${isSubActive ? 'is-active' : ''}`}
                          data-detail={sp.id}
                          aria-pressed={isSubActive}
                          onClick={event => selectDetail(sp.id, event.currentTarget)}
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
          {sceneState !== 'outside' ? (
            <PCScene3D
              rendering={sceneState === 'visible'}
              cameraBookmark={cameraBookmark}
              resetView={resetView}
              selectedPartId={selectedPartId}
              selectedSubpartId={selectedSubpartId}
              onSelectPart={handleGridPartSelect}
              onGridLabelMount={focusOnMount}
              onSelectSubpart={setSelectedSubpartId}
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
          ) : (
            <div className="pw-3d-placeholder">
              <span>در حالِ آماده‌سازیِ صحنهٔ سه‌بعدی...</span>
            </div>
          )}

          <div className="viewer-annotations">
            {!beneathModel && detailPanel}

            {/* Subtle Bottom HUD */}
            <div className="pw-3d-hud-foot">
              {!captionBelow && <span>{viewHint}</span>}
              {explodeAmount > 0 && (
                <span className="pw-hud-status">
                  {PC_PARTS.length.toLocaleString('fa-IR')} گروه قطعه از هم فاصله گرفته‌اند.
                </span>
              )}
              {socketOpen && (!currentSubpart || currentSubpart.autoOpenSocket) && explodeAmount === 0 && (
                <span className="pw-hud-status">
                  قاب فلزیِ سوکت باز است.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      {captionBelow && <p className="hardware-view-caption">{viewHint}</p>}
      {beneathModel && detailPanel}
      {detailPhotos && <PartPhotos items={detailPhotos} />}
    </div>
  );
}
