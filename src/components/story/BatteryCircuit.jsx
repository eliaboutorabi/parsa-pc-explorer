import { useId } from 'react';

// The visible gaps are the actual contact points of the two cell holders and switch.
export default function BatteryCircuit({ cells, closed, elapsed, powered }) {
  const title = useId();
  return <figure className="battery-circuit" data-powered={powered}>
    <figcaption><strong>زیر ماشین</strong><span>{powered ? 'راه برق کامل است' : 'راه برق قطع است'}</span></figcaption>
    <svg viewBox="0 0 350 126" role="img" aria-labelledby={title}>
      <title id={title}>{`دو باتری و یک کلید در راه موتور. ${cells.filter(Boolean).length.toLocaleString('fa-IR')} باتری سر جای خود است. کلید ${closed ? 'روشن' : 'خاموش'} است.`}</title>
      <g className="battery-trace" fill="none" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M72 33H38Q30 33 30 41V87Q30 95 38 95H147 M133 33H168 M229 33H284 M319 41v46q0 8-8 8h-119" />
        <path className="battery-blade" d={closed ? 'M284 33L319 41' : 'M284 33L313 14'} />
      </g>
      {[72, 168].map((x, i) => <g key={x} transform={`translate(${x} 33)`} data-cell={cells[1 - i] ? 'installed' : 'empty'}>
        <path d="M0 -10v20M61 -10v20" className="battery-terminal" />
        {cells[1 - i] ? <>
          <rect x="1" y="-12" width="55" height="24" rx="4" fill="#795e8d" stroke="#493e59" strokeWidth="1.5" />
          <path d="M41 -11H54Q56 -11 56 -9V9Q56 11 54 11H41Z" fill="#eab575" />
          <path d="M56 -5h5V5h-5Z" fill="#bdac97" />
          <path d="M8 0h8" stroke="#f6e5ff" strokeWidth="2" /><path d="M43 0h9m-4.5 -4.5v9" stroke="#523c35" strokeWidth="2" />
        </> : <rect x="3" y="-11" width="55" height="22" rx="4" className="battery-empty-cell" />}
        <text x="30" y="29">{i === 0 ? 'باتری دوم' : 'باتری اول'}</text>
      </g>)}
      <circle cx="284" cy="33" r="4" className="battery-pivot" /><circle cx="319" cy="41" r="4" className="battery-pivot" />
      <text x="301" y="65">کلید</text>
      <g transform="translate(170 95)" className="battery-motor">
        <rect x="-24" y="-16" width="48" height="31" rx="8" fill="#9da7b3" stroke="#526173" strokeWidth="2" />
        <circle r="12.5" fill="#525c71" stroke="#d7dae2" strokeWidth="2" />
        <g transform={`rotate(${(elapsed * .115) % 360})`} className="battery-rotor">
          <path d="M-1 0L-3 -8Q2 -12 4 -6L2 0L7 4Q6 9 1 8L-1 2L-6 5Q-11 2 -8 -2Z" fill="#e9b977" />
          <circle r="2" fill="#694b42" />
        </g>
      </g>
      <text x="170" y="124">موتور</text>
      {powered && <g className="battery-arrows" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="m251 29 6 4-6 4m64 31 4 6 4-6m-80 23-6 4 6 4m-145-8-6 4 6 4m-72-32 4-6 4 6" />
      </g>}
    </svg>
  </figure>;
}
