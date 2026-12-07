import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Award, Check, CheckCircle2, ChevronDown, Fingerprint, RotateCcw, Search, Wrench } from 'lucide-react';
import { MISSIONS } from '../../data/courseMeta';
import PartPhotos from '../PartPhotos';
import { CASES } from './doctorCases';
import './doctorCases.css';

const STORAGE_KEY = 'parsa-solved-cases-v1';
const MISSION = 'mission-doctor-pc';
const fa = (n) => n.toLocaleString('fa-IR');

function readSolvedCases() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(stored)) return [];
    return CASES.filter(({ id }) => stored.includes(id)).map(({ id }) => id);
  } catch {
    return [];
  }
}

export default function DoctorPcCapstone({ solvedMissions = [], onMissionComplete }) {
  const [solved, setSolved] = useState(readSolvedCases);
  const [index, setIndex] = useState(() => Math.max(0, CASES.findIndex(({ id }) => !solved.includes(id))));
  const [guess, setGuess] = useState(null);
  const titleRef = useRef(null);
  const current = CASES[index];
  const isSolved = solved.includes(current.id);
  const selected = isSolved ? current.answer : guess;
  const { Icon } = current;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(solved));
    } catch {
      // The session remains playable when the browser disables storage.
    }
  }, [solved]);

  useEffect(() => {
    if (solved.length >= 4 && !solvedMissions.includes(MISSION)) onMissionComplete?.(MISSION);
  }, [solved.length, solvedMissions, onMissionComplete]);

  function openCase(next) {
    setIndex(next);
    setGuess(null);
    requestAnimationFrame(() => {
      const title = titleRef.current;
      if (!title) return;
      title.focus({ preventScroll: true });
      const { top, bottom } = title.getBoundingClientRect();
      if (top < 65 || bottom > window.innerHeight) title.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
  }

  function choose(choice) {
    if (isSolved) return;
    setGuess(choice);
    if (choice === current.answer) {
      setSolved((previous) => previous.includes(current.id) ? previous : [...previous, current.id]);
    }
  }

  const firstUnsolved = CASES.findIndex(({ id }) => !solved.includes(id));
  const atEnd = index === CASES.length - 1;
  const nextIndex = atEnd ? Math.max(0, firstUnsolved) : index + 1;
  const nextLabel = atEnd ? (firstUnsolved === -1 ? 'مرور از پرونده‌ی اول' : 'رفتن به پرونده‌ی باز') : 'پرونده‌ی بعدی';

  return (
    <section className="doctor-files" aria-labelledby="doctor-files-title">
      <header className="doctor-files-header">
        <div>
          <span className="doctor-files-label"><Wrench size={15} aria-hidden="true" /> مأموریت پنجم</span>
          <h3 id="doctor-files-title">پرونده‌های کارآگاه پارسا</h3>
          <p>چهار پرونده را حل کن تا نشان کارآگاه را بگیری.</p>
        </div>
        <div className="doctor-progress" aria-live="polite">
          <strong>{fa(solved.length)} از {fa(CASES.length)}</strong>
          <span>پرونده حل شده</span>
        </div>
      </header>

      <nav className="doctor-file-nav" aria-label="انتخاب پرونده">
        {CASES.map(({ id, label, Icon: CaseIcon }, i) => (
          <button type="button" key={id} aria-current={i === index ? 'step' : undefined}
            aria-label={`پرونده‌ی ${fa(i + 1)}، ${label}${solved.includes(id) ? '، حل شده' : ''}`}
            onClick={() => openCase(i)}>
            <CaseIcon size={16} aria-hidden="true" />
            {label}
            {solved.includes(id) && <Check className="doctor-nav-check" size={13} aria-hidden="true" />}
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
            <PartPhotos items={current.photos} />
            <details className="doctor-report">
              <summary>گزارش فنی این پرونده <ChevronDown size={15} aria-hidden="true" /></summary>
              <dl>
                {current.report.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            </details>
          </aside>

          <div className="doctor-answer">
            <h5>{current.question}</h5>
            <div className="doctor-choices">
              {current.choices.map(([text], i) => (
                <button key={text} type="button" aria-disabled={isSolved || undefined}
                  className={i === selected ? (isSolved ? 'is-correct' : 'is-retry') : undefined}
                  onClick={() => choose(i)}>
                  <span className="doctor-choice-symbol" aria-hidden="true">
                    {isSolved && i === selected ? <Check size={14} /> : ['الف', 'ب', 'ج'][i]}
                  </span>
                  {text}
                </button>
              ))}
            </div>
            <div className="doctor-feedback" role="status">
              {selected !== null && (
                <div className={isSolved ? 'is-correct' : 'is-retry'}>
                  <strong>{isSolved ? 'پرونده حل شد!' : 'یک بار دیگر امتحان کن.'}</strong>
                  <p>{current.choices[selected][1]}</p>
                </div>
              )}
            </div>
            {isSolved && <button type="button" className="doctor-next" onClick={() => openCase(nextIndex)}>
              {nextLabel}<ArrowLeft size={16} aria-hidden="true" />
            </button>}
          </div>
        </div>
      </article>

      <footer className="pw-certificate">
        <div className="pw-cert-icon"><Award size={30} aria-hidden="true" /></div>
        <div className="pw-cert-body">
          <span className="pw-cert-kicker">کارنامه‌ی کارگاه پارسا</span>
          <h4>{solvedMissions.length === MISSIONS.length
            ? 'پارسا، گواهی مهندس ارشد سخت‌افزار را گرفتی!'
            : `${fa(solvedMissions.length)} از ${fa(MISSIONS.length)} مأموریت کارگاه را تمام کرده‌ای.`}</h4>
          <div className="pw-cert-badges">
            {MISSIONS.map((m) => (
              <span key={m.id} className={`pw-cert-badge ${solvedMissions.includes(m.id) ? 'is-done' : ''}`}>
                {solvedMissions.includes(m.id) && <CheckCircle2 size={13} aria-hidden="true" />}
                {m.shortTitle}
              </span>
            ))}
          </div>
        </div>
        {(solved.length > 0 || guess !== null) && (
          <button type="button" className="pw-ghost-btn" onClick={() => { setSolved([]); openCase(0); }}>
            <RotateCcw size={14} aria-hidden="true" /> تمرین دوباره‌ی پرونده‌ها
          </button>
        )}
      </footer>
    </section>
  );
}
