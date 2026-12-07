import React from 'react';

const positions = [[65, 65], [65, 121], [257, 71]];
const labels = ['فنِ جلوی بالا', 'فنِ جلوی پایین', 'فنِ پشت'];

function CaseFan({ x, y, on }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-18" y="-22" width="36" height="44" rx="5" fill="#263247" stroke="#8c9bad" strokeWidth="1.8" />
      <circle r="14" fill="#162235" />
      <g className={on ? 'case-rotor moving' : 'case-rotor'}>
        {[0, 90, 180, 270].map(angle => <path key={angle} transform={`rotate(${angle})`}
          d="M-1 -2 Q-8 -11 -4 -12 Q3 -15 8 -10 Q5 -5 2 -2 Z" fill={on ? '#b8eafa' : '#8993a3'} />)}
      </g>
      <circle r="3" fill="#d4dce7" />
    </g>
  );
}

export default function CaseAirflowDiagram({ fans, blocked, running, onToggleIntake }) {
  const intake = Math.min(2, fans);
  const exhaust = fans === 3;
  const caption = !fans
    ? (blocked ? 'هر سه فن کیس ایستاده‌اند. جلوی کیس بسته است. کمی هوای اتاق از شکاف پایین می‌آید و هوای گرم آرام از بالا خارج می‌شود.'
      : 'دریچه باز است و هر سه فن کیس ایستاده‌اند. کمی هوای اتاق از جلو می‌آید. خط‌چین نارنجی نشان می‌دهد هوای گرم آرام بالا می‌رود.')
    : blocked
      ? 'فن می‌چرخد، ولی دریچه‌ی بسته راه هوای جلو را گرفته است. کمی هوا از شکاف پایین می‌آید. راه هوا را روی شکل باز کن.'
      : exhaust
        ? 'دو فن جلو هوا را به کیس می‌فرستند. هوا از کنار خنک‌کننده می‌گذرد و فن پشت هوای گرم‌تر را بیرون می‌فرستد.'
        : `${intake === 2 ? 'دو فن جلو هوا را به کیس می‌فرستند.' : 'یک فن جلو هوا را به کیس می‌فرستد.'} فن پشت ایستاده است، ولی فشار این باد، هوای گرم‌تر را از توری پشت بیرون می‌راند.`;
  return (
    <figure className="thermal-figure thermal-case" data-running={running}>
      <div className="thermal-case-stage">
        <svg role="img" viewBox="0 0 340 204" className="pw-thermal-svg"
          aria-label={`برش کیس. دریچه‌ی جلو ${blocked ? 'بسته' : 'باز'} است. ${labels.map((label, i) => label + (i < fans ? ' روشن' : ' خاموش')).join('، ')}.`}>
          <rect x="40" y="21" width="244" height="153" rx="10" fill="var(--color-bg-secondary)" stroke="#8695a6" strokeWidth="3" />
          <path d="M59 178v7m202 -7v7" stroke="#8995a4" strokeWidth="7" strokeLinecap="round" />
          <path d="M37 37v114m249 -108v58" stroke="#64758a" strokeWidth="5" strokeDasharray="3 4" />
          <path d="M80 174h31m82 -153h35" fill="none" stroke="#64758a" strokeWidth="4" strokeDasharray="2 3" />
          <rect x="111" y="128" width="93" height="13" rx="3" fill="#697983" />
          <rect x="143" y="120" width="31" height="8" rx="2" fill="#bc8a63" />
          {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="133" y={63 + i * 9} width="53" height="4" rx="1" fill="#8395a8" />)}
          <path d="M146 120V59m22 61V59" fill="none" stroke="#c48657" strokeWidth="4" />
          {positions.map(([x, y], i) => <CaseFan key={i} x={x} y={y} on={i < fans} />)}
          {[65, 121].map((y, i) => i < fans && !blocked && <g key={y} className="case-flow" fill="none" stroke="#4ba4c8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M7 ${y}h24l-6 -5m6 5-6 5`} />
            <path d={`M88 ${y}q16 0 33 ${i ? -13 : 4}m-6 -4 6 4 -4 6`} />
          </g>)}
          {blocked && <path data-air-path="leak-in" d="M88 182q0 -20 30 -31l-7 -1m7 1-5 6"
            stroke="#4ba4c8" fill="none" strokeWidth="2" strokeDasharray="3 3" />}
          {!fans && !blocked && <path data-air-path="passive-in" d="M9 141q13 0 26 -4l-5 -2m5 2-3 5"
            stroke="#4ba4c8" fill="none" strokeWidth="2" strokeDasharray="3 3" />}
          {!fans && <path data-air-path="passive-top" d="M200 51q8 -11 9 -37l-4 6m4 -6 3 6"
            stroke="#cf8450" fill="none" strokeWidth="2" strokeDasharray="3 3" />}
          {fans > 0 && !exhaust && <path data-air-path="passive-rear" d="M215 77q12 -1 20 -5l-6 -2m6 2-3 5M289 72h21l-5 -4m5 4-5 4"
            stroke="#cf8450" fill="none" strokeWidth="2" strokeDasharray="3 3" />}
          {exhaust && <g data-air-path="powered-rear" className="case-flow" opacity={blocked ? .6 : 1} fill="none" stroke="#cf8450" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={blocked ? 'M209 81l15 -5 -6 -2m6 2-3 5M290 72h20l-5 -4m5 4-5 4' :
              'M197 86q16 0 34 -12l-7 -2m7 2-2 7M290 72h34l-6 -5m6 5-6 5'} />
          </g>}
          {blocked ? <g>
            <rect x="27" y="36" width="17" height="116" rx="4" fill="#b46250" stroke="#803e35" strokeWidth="2" />
            {[53, 85, 117].map(y => <path key={y} d={`M30 ${y}l11 12m0 -12-11 12`} stroke="#ffddad" fill="none" strokeWidth="2" />)}
          </g> : <g>
            <rect x="27" y="36" width="8" height="116" rx="3" fill="#526c7b" stroke="#7798a7" />
            {[56, 80, 104, 128].map(y => <path key={y} d={`M29 ${y}h4`} stroke="#c4d5d9" strokeWidth="2" />)}
          </g>}
          <g className="thermal-case-labels" textAnchor="middle" aria-hidden="true">
            <text x="65" y="199">جلوی کیس</text><text x="257" y="199">پشت کیس</text>
          </g>
        </svg>
        <button type="button" className="thermal-diagram-intake" aria-label="بستن دریچه روی شکل کیس"
          aria-pressed={blocked} title={blocked ? 'باز کردن دریچه' : 'بستن دریچه'} onClick={onToggleIntake} />
      </div>
      <figcaption>
        <div className="thermal-fan-states">{labels.map((label, i) =>
          <span key={label} data-on={i < fans}>{label}<b>{i < fans ? 'روشن' : 'خاموش'}</b></span>
        )}</div>
        <p>{caption}</p>
      </figcaption>
    </figure>
  );
}
