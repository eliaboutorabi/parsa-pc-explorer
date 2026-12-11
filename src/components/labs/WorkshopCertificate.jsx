import { Award, Check, ChevronLeft } from 'lucide-react';
import { MISSIONS } from '../../data/courseMeta';
import './workshopCertificate.css';

const badges = {
  'mission-binary-lock': { color: '#d7a249', tile: 0 },
  'mission-logic-alarm': { color: '#cd826e', tile: 1 },
  'mission-thermal-rescue': { color: '#6ca7ae', tile: 2 },
  'mission-cable-workbench': { color: '#a18ac1', tile: 3 },
  'mission-doctor-pc': { color: '#c8985a', tile: 4 },
};
const fa = n => n.toLocaleString('fa-IR');

export default function WorkshopCertificate({ solved, onVisit }) {
  const complete = MISSIONS.every(mission => solved.includes(mission.id));
  const progressText = `${fa(solved.length)} از ${fa(MISSIONS.length)} نشان را گرفتی.`;
  return <section id="doctor-certificate" className="pw-certificate" data-complete={complete} aria-labelledby="certificate-title">
    <div className="certificate-heading">
      <div className="pw-cert-body">
        <span className="pw-cert-kicker"><Award size={17} aria-hidden="true" />کارنامه‌ی کارگاه پارسا</span>
        <h4 id="certificate-title">{complete ? 'پارسا، هر پنج نشان را گرفتی!' : 'نشان‌های پارسا'}</h4>
        <p className="certificate-status" role="status" aria-atomic="true">
          <span className={complete ? 'sr-only' : undefined}>{progressText}</span>
          {complete && ' گواهیِ مهندس ارشد سخت‌افزار برای پارسا'}
        </p>
        <p className="doctor-certificate-prompt">{complete ? 'روی هر نشان بزن تا بازی‌اش را دوباره ببینی.' : 'نشانی را که «شروع» دارد بزن. بعد از بازی، «کارنامه» را بزن تا نشانت را ببینی.'}</p>
      </div>
      <img className="certificate-portrait" src="./illustrations/previews/parsa-and-robot-512.webp" alt="پارسا پشت کامپیوترش کنار ربات کوچک" loading="lazy" width="512" height="560" />
    </div>
    <div className="pw-cert-badges" role="group" aria-label="پنج مأموریت کارگاه">
      {MISSIONS.map(mission => {
        const done = solved.includes(mission.id), badge = badges[mission.id];
        const chapter = fa(Number(mission.chapterId.slice(5)));
        return <button key={mission.id} type="button" id={'badge-' + mission.id}
          className={'pw-cert-badge' + (done ? ' is-done' : '')} style={{ '--badge-color': badge.color }}
          aria-label={`${mission.badgeTitle}، فصل ${chapter}، ${done ? 'نشان گرفته شده، مرور بازی' : 'هنوز نشان نگرفته‌ای، شروع مأموریت'}`}
          onClick={event => onVisit(mission.chapterId, mission.id, event.currentTarget)}>
          <span className="cert-stamp" aria-hidden="true">
            <span className="cert-pixel" style={{ backgroundPositionX: `${badge.tile * 25}%` }} />
            {done && <span className="cert-check"><Check size={13} strokeWidth={3} /></span>}
          </span>
          <strong>{mission.badgeTitle}</strong>
          <span className="cert-action">
            <span>فصل {chapter}</span>
            <span className="cert-action-verb"><span aria-hidden="true">·</span>{done ? 'مرور' : 'شروع'}<ChevronLeft size={13} aria-hidden="true" /></span>
          </span>
        </button>;
      })}
    </div>
  </section>;
}
