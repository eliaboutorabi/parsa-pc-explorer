import { useEffect, useState } from 'react';
import { Award, BookOpen, Check } from 'lucide-react';
import { CHAPTERS, MISSIONS } from '../data/courseMeta';

export default function ChapterTrail({ activeSection, progress, onNavigate, onCertificate }) {
  const [browsing, setBrowsing] = useState(null);
  const [preview, setPreview] = useState(null);
  const current = CHAPTERS.find(chapter => chapter.id === activeSection) || CHAPTERS[0];

  useEffect(() => {
    function dismissHint(event) {
      if (event.key === 'Escape') setPreview(null);
    }
    window.addEventListener('keydown', dismissHint);
    return () => window.removeEventListener('keydown', dismissHint);
  }, []);

  function moveFocus(event) {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
    const from = buttons.indexOf(event.target);
    if (from < 0) return;
    const next = {
      ArrowLeft: Math.min(from + 1, buttons.length - 1),
      ArrowRight: Math.max(from - 1, 0),
      Home: 0,
      End: buttons.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[next].focus({ preventScroll: true });
  }

  return (
    <nav className="pw-thread-rail" aria-label="مسیر فصل‌های کتاب">
      <div className="pw-trail-caption">
        <strong>{current.partLabel}
          {current.id !== 'hero' && <span className="pw-trail-name">{current.navLabel}</span>}
        </strong>
        <button type="button" className="pw-trail-report" onClick={onCertificate}
          aria-label={`کارنامه‌ی من، ${progress.missions.length.toLocaleString('fa-IR')} از ${MISSIONS.length.toLocaleString('fa-IR')} نشان`}>
          <Award size={14} aria-hidden="true" /><span>کارنامه</span>
          <span>{progress.missions.length.toLocaleString('fa-IR')} از {MISSIONS.length.toLocaleString('fa-IR')}</span>
        </button>
      </div>
      <div className="pw-thread-nodes" onKeyDown={moveFocus}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setBrowsing(null);
            setPreview(null);
          }
        }}>
        {CHAPTERS.map((chapter, i) => {
          const title = chapter.partLabel + '، ' + chapter.navLabel;
          const mission = MISSIONS.find(item => item.id === chapter.missionId);
          const earned = mission && progress.missions.includes(mission.id);
          const hint = mission ? `نشان «${mission.badgeTitle}» را ${earned ? 'گرفته‌ای' : 'هنوز نگرفته‌ای'}.` : '';
          return <button key={chapter.id} type="button" className="pw-thread-node"
            data-visited={progress.visited.includes(chapter.id)}
            data-solved={Boolean(earned)}
            data-hint={hint ? title + '\n' + hint : title}
            data-show-hint={preview === chapter.id || undefined}
            aria-label={title}
            aria-describedby={hint ? 'trail-status-' + chapter.id : undefined}
            aria-current={current.id === chapter.id ? 'step' : undefined}
            tabIndex={(browsing || current.id) === chapter.id ? 0 : -1}
            onFocus={event => {
              setBrowsing(chapter.id);
              if (event.currentTarget.matches(':focus-visible')) setPreview(chapter.id);
            }}
            onPointerEnter={event => { if (event.pointerType !== 'touch') setPreview(chapter.id); }}
            onPointerLeave={() => setPreview(previous => previous === chapter.id ? null : previous)}
            onClick={() => onNavigate(chapter.id)}>
            <span className="pw-trail-dot" aria-hidden="true">
              {i ? i.toLocaleString('fa-IR') : <BookOpen size={13}/>}
              {earned && <Check className="pw-trail-earned" size={10} strokeWidth={3}/>}
            </span>
            {hint && <span id={'trail-status-' + chapter.id} className="sr-only">{hint}</span>}
          </button>;
        })}
      </div>
    </nav>
  );
}
