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

export default function CaseAirflowDiagram({ fans, blocked, running }) {
  const intake = Math.min(2, fans);
  const exhaust = fans === 3;
  const caption = blocked
    ? 'جلوی دریچه پوشیده است. حتی اگر فن بچرخد، از این راه هوای کمی می‌رسد. کمی هوا هنوز از شکاف‌های دیگر وارد می‌شود.'
    : intake ? 'هوای اتاق از دریچه‌ی باز و فن‌های جلو وارد می‌شود. در راه از کنار خنک‌کننده می‌گذرد و گرما را با خود می‌برد.'
      : 'دریچه باز است، اما فن‌های کیس ایستاده‌اند. جابه‌جایی هوا درون کیس آهسته‌تر است.';
  return (
    <figure className="thermal-figure thermal-case" data-running={running}>
      <svg role="img" viewBox="0 0 340 204" className="pw-thermal-svg"
        aria-label={`برش کیس. دریچه‌ی جلو ${blocked ? 'بسته' : 'باز'} است. ${labels.map((label, i) => label + (i < fans ? ' روشن' : ' خاموش')).join('، ')}.`}>
        <rect x="40" y="21" width="244" height="153" rx="10" fill="var(--color-bg-secondary)" stroke="#8695a6" strokeWidth="3" />
        <path d="M59 178v7m202 -7v7" stroke="#8995a4" strokeWidth="7" strokeLinecap="round" />
        <path d="M37 37v114m249 -108v58" stroke="#64758a" strokeWidth="5" strokeDasharray="3 4" />
        <rect x="111" y="128" width="93" height="13" rx="3" fill="#697983" />
        <rect x="143" y="120" width="31" height="8" rx="2" fill="#bc8a63" />
        {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="133" y={63 + i * 9} width="53" height="4" rx="1" fill="#8395a8" />)}
        <path d="M146 120V59m22 61V59" fill="none" stroke="#c48657" strokeWidth="4" />
        {positions.map(([x, y], i) => <CaseFan key={i} x={x} y={y} on={i < fans} />)}
        {[65, 121].map((y, i) => i < fans && !blocked && <g key={y} className="case-flow" fill="none" stroke="#4ba4c8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M7 ${y}h24l-6 -5m6 5-6 5`} />
          <path d={`M88 ${y}q16 0 33 ${i ? -13 : 4}m-6 -4 6 4 -4 6`} />
        </g>)}
        {blocked && fans > 0 && <path d="M88 182q0 -20 30 -31l-7 -1m7 1-5 6"
          stroke="#4ba4c8" fill="none" strokeWidth="2" strokeDasharray="3 3" />}
        {exhaust && <g className="case-flow" opacity={blocked ? .6 : 1} fill="none" stroke="#cf8450" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d={blocked ? 'M209 81l15 -5 -6 -2m6 2-3 5M290 72h20l-5 -4m5 4-5 4' :
            'M197 86q16 0 34 -12l-7 -2m7 2-2 7M290 72h34l-6 -5m6 5-6 5'} />
        </g>}
        {blocked && <g>
          <rect x="27" y="36" width="17" height="116" rx="4" fill="#b46250" stroke="#803e35" strokeWidth="2" />
          {[53, 85, 117].map(y => <path key={y} d={`M30 ${y}l11 12m0 -12-11 12`} stroke="#ffddad" fill="none" strokeWidth="2" />)}
        </g>}
        <g className="thermal-case-labels" textAnchor="middle" aria-hidden="true">
          <text x="65" y="199">جلوی کیس</text><text x="257" y="199">پشت کیس</text>
        </g>
      </svg>
      <figcaption>
        <div className="thermal-fan-states">{labels.map((label, i) =>
          <span key={label} data-on={i < fans}>{label}<b>{i < fans ? 'روشن' : 'خاموش'}</b></span>
        )}</div>
        <p>{caption}</p>
      </figcaption>
    </figure>
  );
}
