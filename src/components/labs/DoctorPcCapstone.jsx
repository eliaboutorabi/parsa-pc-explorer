import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, Check, CheckCircle2, ChevronDown, Fingerprint, RotateCcw, Search, Wrench } from 'lucide-react';
import WorkshopCertificate from './WorkshopCertificate';
import CasePhotoClues from './CasePhotoClues';
import CaseNetworkTrial from './CaseNetworkTrial';
import { useTabCheckpoint } from '../useTabCheckpoint';
import { CASES } from './doctorCases';
import './doctorCases.css';

const STORAGE_KEY = 'parsa-solved-cases-v1';
const MISSION = 'mission-doctor-pc';
const ROUND_KEY = 'parsa-doctor-practice';
const GUESS_KEY = 'parsa-doctor-clues-in-progress';
const BADGE_GOAL = 4;
const fa = (n) => n.toLocaleString('fa-IR');

function knownCases(value) {
  return Array.isArray(value) ? CASES.filter(({ id }) => value.includes(id)).map(({ id }) => id) : null;
}

function readSolvedCases() {
  try {
    return knownCases(JSON.parse(localStorage.getItem(STORAGE_KEY))) || [];
  } catch {
    return [];
  }
}

function saveCases(ids) {
  const merged = knownCases([...readSolvedCases(), ...ids]);
  try {
    const record = JSON.stringify(merged);
    if (localStorage.getItem(STORAGE_KEY) !== record) localStorage.setItem(STORAGE_KEY, record);
  } catch {
    // Case records are still available for this visit.
  }
  return merged;
}

function linkedCase() {
  const address = window.location.hash.slice(1) || new URLSearchParams(window.location.search).get('section');
  const returnTo = window.history.state?.bookReturnTo;
  const source = CASES.findIndex(({ id }) => returnTo === 'experiment-' + id || returnTo === 'award-' + id);
  return source >= 0 ? source : CASES.findIndex(({ id }) => id === address);
}

function readGuesses() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(GUESS_KEY)) || {};
    return Object.fromEntries(CASES.flatMap(({ id, choices, answer }) => {
      const guess = saved[id];
      return Number.isInteger(guess) && guess >= 0 && guess < choices.length && guess !== answer ? [[id, guess]] : [];
    }));
  } catch {
    return {};
  }
}

function readAt(element) {
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function CaseReport({ file, summaryRef, onRetry }) {
  const [open, setOpen] = useTabCheckpoint('parsa.doctor.report.' + file.id, false,
    value => typeof value === 'boolean', { saveOnChange: true });
  return <details className="doctor-report" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary ref={summaryRef} onClick={event => { event.preventDefault(); setOpen(value => !value); }}>
      گزارش فنی این پرونده <ChevronDown size={15} aria-hidden="true" />
    </summary>
    <dl>
      {file.report.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
    {onRetry && <button type="button" className="pw-ghost-btn doctor-retry" onClick={onRetry}>
      دوباره جواب بده <ArrowLeft size={15} aria-hidden="true" />
    </button>}
  </details>;
}

export default function DoctorPcCapstone({ solvedMissions = [], onMissionComplete, onNavigate }) {
  const [solved, setSolved] = useState(readSolvedCases);
  const [round, setRound] = useState(() => {
    try { return knownCases(JSON.parse(sessionStorage.getItem(ROUND_KEY))); }
    catch { return null; }
  });
  const shown = round ?? solved;
  const [index, setIndex] = useState(() => {
    const linked = linkedCase();
    return linked >= 0 ? linked : Math.max(0, CASES.findIndex(({ id }) => !shown.includes(id)));
  });
  const [guesses, setGuesses] = useState(readGuesses);
  const titleRef = useRef(null);
  const feedbackRef = useRef(null);
  const reportSummary = useRef(null);
  const questionRef = useRef(null);
  const current = CASES[index];
  const isSolved = shown.includes(current.id);
  const awarded = solvedMissions.includes(MISSION);
  const casesLeft = Math.max(0, BADGE_GOAL - solved.length);
  const badgeHint = casesLeft === BADGE_GOAL
    ? 'از بین این شش پرونده، هر چهار تا را که دوست داری حل کن تا نشان کارآگاه را بگیری.'
    : fa(casesLeft) + ' پرونده‌ی دیگر حل کن تا نشان کارآگاه را بگیری.';
  const selected = isSolved ? current.answer : guesses[current.id] ?? null;
  const retrying = selected !== null && !isSolved;
  const { Icon } = current;

  useEffect(() => {
    function followLink() {
      const next = linkedCase();
      if (next >= 0) {
        setIndex(next);
      }
    }
    function followRecord(event) {
      if (event.storageArea !== localStorage) return;
      if (event.key === null || (event.key === STORAGE_KEY && event.newValue === null)) setSolved(readSolvedCases());
      if (event.key === STORAGE_KEY && event.newValue) setSolved(previous => saveCases(previous));
    }
    window.addEventListener('hashchange', followLink);
    window.addEventListener('popstate', followLink);
    window.addEventListener('storage', followRecord);
    return () => {
      window.removeEventListener('hashchange', followLink);
      window.removeEventListener('popstate', followLink);
      window.removeEventListener('storage', followRecord);
    };
  }, []);

  useEffect(() => {
    try {
      if (round === null) sessionStorage.removeItem(ROUND_KEY);
      else sessionStorage.setItem(ROUND_KEY, JSON.stringify(round));
    } catch {
      // Private browsing can keep the practice round in memory.
    }
  }, [round]);

  useEffect(() => {
    try { sessionStorage.setItem(GUESS_KEY, JSON.stringify(guesses)); }
    catch { /* The clue remains available in this visit. */ }
  }, [guesses]);

  useEffect(() => {
    if (solved.length >= BADGE_GOAL && !awarded) onMissionComplete?.(MISSION);
  }, [solved.length, awarded, onMissionComplete]);

  function openCase(next) {
    const url = new URL(window.location.href);
    if (next !== index && ['', '#part-10', '#doctor-files-title', '#' + MISSION].includes(url.hash)) {
      // Make Back return to the case the child was reading before the first switch.
      url.hash = current.id;
      window.history.replaceState(window.history.state, '', url);
    }
    url.searchParams.delete('section');
    url.hash = CASES[next].id;
    if (url.href !== window.location.href) window.history.pushState(null, '', url);
    setIndex(next);
    requestAnimationFrame(() => {
      const title = titleRef.current;
      if (!title) return;
      title.focus({ preventScroll: true });
      const { top, bottom } = title.getBoundingClientRect();
      const header = document.querySelector('.pw-header');
      if (top < header.offsetHeight || bottom > window.innerHeight) title.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  function choose(choice) {
    if (isSolved) return;
    setGuesses(previous => ({ ...previous, [current.id]: choice }));
    if (choice === current.answer) {
      setSolved(previous => saveCases([...previous, current.id]));
      setRound(previous => previous === null ? null : knownCases([...previous, current.id]));
    }
    requestAnimationFrame(() => {
      const feedback = feedbackRef.current;
      if (feedback && feedback.getBoundingClientRect().bottom > window.innerHeight - 12) {
        feedback.scrollIntoView({ block: 'end', behavior: 'instant' });
      }
    });
  }

  function visitActivity(chapter, target, button) {
    window.history.replaceState({ ...window.history.state, bookReturnTo: button.id }, '');
    onNavigate(chapter, target);
  }

  const nextUnsolved = CASES.findIndex(({ id }, i) => i > index && !shown.includes(id));
  const firstUnsolved = CASES.findIndex(({ id }) => !shown.includes(id));
  const nextIndex = nextUnsolved >= 0 ? nextUnsolved : firstUnsolved >= 0 ? firstUnsolved : (index + 1) % CASES.length;
  const nextLabel = (firstUnsolved >= 0 ? 'برو به پرونده‌ی ' : 'مرور پرونده‌ی ') + CASES[nextIndex].label;

  return (
    <section className="doctor-files" id={MISSION} data-book-terms="کارآگاه پرونده کارنامه تشخیص عیب‌یابی تعمیر نشان doctor detective repair" aria-labelledby="doctor-files-title">
      <header className="doctor-files-header">
        <div>
          <span className="doctor-files-label"><Wrench size={15} aria-hidden="true" /> مأموریت پنجم</span>
          <h3 id="doctor-files-title">پرونده‌های کارآگاه پارسا</h3>
          <p>{round !== null ? 'دور تمرین است. پرونده‌هایی که قبلاً حل کرده‌ای در کارنامه‌ات می‌مانند.'
            : awarded || casesLeft === 0 ? 'نشان کارآگاه را گرفته‌ای. یک پرونده را باز کن تا سرنخ‌هایش را مرور کنی.'
              : badgeHint}</p>
        </div>
        <div className="doctor-progress" aria-live="polite">
          <strong>{fa(shown.length)} از {fa(CASES.length)}</strong>
          <span>{round === null ? 'ثبت‌شده در کارنامه' : 'حل‌شده در این تمرین'}</span>
        </div>
      </header>

      <nav className="doctor-file-nav" aria-label="انتخاب پرونده">
        {CASES.map(({ id, label, title, story, aliases, Icon: CaseIcon }, i) => (
          <button type="button" key={id} id={id} data-book-title={'پرونده‌ی ' + label} data-book-terms={title + ' ' + story}
            data-book-aliases={[...aliases, 'پرونده ' + fa(i + 1), 'پرونده ' + ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم'][i]].join('|')}
            onFocus={() => { if (linkedCase() === i && index !== i) setIndex(i); }} aria-current={i === index ? 'step' : undefined}
            aria-label={`پرونده‌ی ${fa(i + 1)}، ${label}${shown.includes(id) ? '، حل شده' : ''}`}
            onClick={() => openCase(i)}>
            <CaseIcon size={16} aria-hidden="true" />
            {label}
            {shown.includes(id) && <Check className="doctor-nav-check" size={13} aria-hidden="true" />}
          </button>
        ))}
      </nav>

      <article key={current.id} className="doctor-file" aria-labelledby="doctor-case-title">
        <header className="doctor-case-header">
          <span className="doctor-case-symbol"><Icon size={24} aria-hidden="true" /></span>
          <div>
            <span className="doctor-files-label">پرونده‌ی {fa(index + 1)} از {fa(CASES.length)}</span>
            <h4 ref={titleRef} id="doctor-case-title" tabIndex="-1">{current.title}</h4>
          </div>
        </header>
        <div className="doctor-case-layout">
          <div className="doctor-case-story">
            <p>{current.story}</p>
            <div className="doctor-clue">
              <strong><Fingerprint size={17} aria-hidden="true" /> سرنخ پارسا</strong>
              <p>{current.clue}</p>
            </div>
          </div>

          <aside className="doctor-evidence" aria-label="عکس‌ها و گزارش پرونده">
            <h5><Search size={16} aria-hidden="true" /> از نزدیک ببین</h5>
            <CasePhotoClues caseId={current.id} photos={current.photos} />
            {current.id === 'case-ping-spike' && <CaseNetworkTrial />}
            <CaseReport file={current} summaryRef={reportSummary} onRetry={retrying ? () => readAt(questionRef.current) : null} />
            <button type="button" className="doctor-experiment" id={'experiment-' + current.id}
              onClick={event => visitActivity(current.experiment.chapter, current.experiment.target, event.currentTarget)}>
              <Wrench size={15} aria-hidden="true" />{current.experiment.label}<ArrowLeft size={14} aria-hidden="true" />
            </button>
          </aside>

          <div className="doctor-answer">
            <h5 id="doctor-question" ref={questionRef} tabIndex={-1}>{current.question}</h5>
            <div className="doctor-choices" role="group" aria-labelledby="doctor-question">
              {current.choices.map(([text], i) => (
                <button key={text} type="button" aria-pressed={i === selected} aria-disabled={isSolved || undefined} tabIndex={isSolved && i !== current.answer ? -1 : undefined}
                  className={i === selected ? (isSolved ? 'is-correct' : 'is-retry') : undefined}
                  onClick={() => choose(i)}>
                  <span className="doctor-choice-symbol" aria-hidden="true">
                    {isSolved && i === selected ? <Check size={14} /> : ['الف', 'ب', 'ج'][i]}
                  </span>
                  {text}
                </button>
              ))}
            </div>
            <div className="doctor-feedback" role="status" ref={feedbackRef}>
              {selected !== null && (
                <div className={isSolved ? 'is-correct' : 'is-retry'}>
                  <strong>{isSolved ? 'پرونده حل شد!' : 'یک بار دیگر امتحان کن.'}</strong>
                  <p>{current.choices[selected][1]}</p>
                  {isSolved && round === null && !awarded && casesLeft > 0 && <p className="doctor-badge-hint">{badgeHint}</p>}
                </div>
              )}
            </div>
            {retrying && <button type="button" className="pw-ghost-btn doctor-read-report" onClick={() => {
              const summary = reportSummary.current;
              if (!summary.parentElement.open) summary.click();
              readAt(summary);
            }}><Search size={15} aria-hidden="true" /> در گزارش دنبال سرنخ بگرد</button>}
            {isSolved && <div className="doctor-followup">
              <button type="button" className="doctor-next" onClick={() => openCase(nextIndex)}>
                {nextLabel}<ArrowLeft size={16} aria-hidden="true" />
              </button>
              {awarded && round === null && <button type="button" className="pw-ghost-btn doctor-badge-link" id={'award-' + current.id}
                onClick={event => visitActivity('part-10', 'badge-' + MISSION, event.currentTarget)}>
                <Award size={16} aria-hidden="true" /> نشان کارآگاهت را ببین
              </button>}
              <button type="button" className="pw-ghost-btn" onClick={() => {
                setGuesses(previous => ({ ...previous, [current.id]: null }));
                setRound(previous => previous === null ? [] : previous.filter(id => id !== current.id));
                openCase(index);
              }}><RotateCcw size={14} aria-hidden="true" /> تمرین از همین پرونده</button>
            </div>}
          </div>
        </div>
      </article>

      <div className="doctor-round-control">
        {round !== null
          ? <button type="button" className="pw-ghost-btn" onClick={() => { setGuesses({}); setRound(null); openCase(index); }}>
              <CheckCircle2 size={14} aria-hidden="true" /> برگشت به پرونده‌های من
            </button>
          : (solved.length > 0 || awarded) && <button type="button" className="pw-ghost-btn" onClick={() => { setGuesses({}); setRound([]); openCase(0); }}>
              <RotateCcw size={14} aria-hidden="true" /> تمرین دوباره‌ی پرونده‌ها
            </button>}
      </div>

      <div className="certificate-page">
        <WorkshopCertificate solved={solvedMissions} onVisit={visitActivity} />
      </div>
    </section>
  );
}
