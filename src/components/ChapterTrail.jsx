import { useState } from 'react';
import { Award, BookOpen } from 'lucide-react';
import { CHAPTERS, MISSIONS } from '../data/courseMeta';

export default function ChapterTrail({ activeSection, progress, onNavigate, onCertificate }) {
  const [browsing, setBrowsing] = useState(null);
  const current = CHAPTERS.find(chapter => chapter.id === activeSection) || CHAPTERS[0];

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
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setBrowsing(null); }}>
        {CHAPTERS.map((chapter, i) => (
          <button key={chapter.id} type="button" className="pw-thread-node"
            data-visited={progress.visited.includes(chapter.id)}
            data-solved={Boolean(chapter.missionId && progress.missions.includes(chapter.missionId))}
            aria-label={chapter.partLabel + '، ' + chapter.navLabel}
            aria-current={current.id === chapter.id ? 'step' : undefined}
            tabIndex={(browsing || current.id) === chapter.id ? 0 : -1}
            onFocus={() => setBrowsing(chapter.id)}
            onClick={() => onNavigate(chapter.id)}>
            <span aria-hidden="true">{i ? i.toLocaleString('fa-IR') : <BookOpen size={13}/>}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
