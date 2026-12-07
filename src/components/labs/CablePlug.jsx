// The two USB cables share a connector; the two audio plugs differ by sleeve color.
export default function CablePlug({ kind }) {
  const sleeve = 'var(--cable-color)';
  const steel = '#b7c6d6';
  const ink = '#253344';
  const pins = '#e5c38b';
  let end;
  switch (kind) {
    case 'usb':
      end = <>
        <rect x="19" y="7" width="23" height="18" rx="4" fill={sleeve} />
        <path d="M42 10h19v12H42z" fill={steel} />
        <path d="M48 13h4v2h-4z M55 13h3v2h-3z" fill={ink} />
      </>;
      break;
    case 'hdmi':
      end = <>
        <path d="M19 9h17l8 3v9l-8 3H19z" fill={sleeve} />
        <path d="M43 10h14l5 4v5l-4 3H43z" fill={steel} />
        <path d="M49 13h9l2 2v3l-2 1h-9z" fill={ink} />
        <path d="M50 16h8" stroke={pins} strokeWidth="2" />
      </>;
      break;
    case 'jack':
      end = <>
        <rect x="17" y="11" width="20" height="10" rx="3" fill={sleeve} />
        <path d="M37 13h19l5 3-5 3H37z" fill={pins} />
        <path d="M44 13v6m7-6v6" stroke={ink} strokeWidth="2" />
      </>;
      break;
    case 'lan':
      end = <>
        <path d="M17 9h19l6 4v10H17z" fill={sleeve} />
        <path d="M34 13h25v10H34z M36 8h17l5 5h-5l-4-3H36z" fill={steel} />
        <path d="M45 16h12m-12 3h12" stroke={pins} strokeWidth="1.6" />
        <path d="M48 14v8m4-8v8m4-8v8" stroke={ink} strokeWidth="1" />
      </>;
      break;
    case 'iec':
      end = <>
        <path d="M17 9h17l7-4h14l6 6v14H36l-5-3H17z" fill={sleeve} />
        <path d="M43 7h11l5 5v11H38V12z" fill="#5c6774" stroke={ink} strokeWidth="1.2" />
        <path d="M47 10h3v5h-3z M41 16h3v5h-3z M53 16h3v5h-3z" fill="#101820" />
      </>;
      break;
  }
  return (
    <svg viewBox="0 0 66 32" aria-hidden="true" className="cable-plug">
      <path d="M1 28C8 28 6 16 19 16h6" fill="none" stroke={ink} strokeWidth="6" />
      <path d="M1 27C8 27 6 15 19 15h6" fill="none" stroke={steel} strokeWidth="1.5" />
      {end}
    </svg>
  );
}

export function SeatedPlug({ kind, color, socketColor }) {
  // Only the outer sleeve is visible once the metal tip sits inside the socket.
  const round = kind === 'jack';
  return (
    <svg className="cable-seated-plug" viewBox="0 0 40 25" aria-hidden="true">
      {round ? <circle cx="13" cy="12" r="9.5" fill="#161e27" stroke={socketColor} strokeWidth="2.6" /> :
        <rect x="1" y="2" width={kind === 'lan' ? 23 : 26} height="19" rx="3" fill="#101723" stroke="#aab9c8" />}
      {round ? <ellipse cx="13" cy="12" rx="7" ry="6.5" fill={color} stroke="#222e3e" /> : <>
        <path d={kind === 'hdmi' ? 'M4 5h18v9l-3 3H7l-3-3z' : kind === 'iec' ? 'M5 7l3-3h10l4 4v10H5z' : 'M4 5h17v12H4z'}
          fill={color} stroke="#263444" strokeWidth="1.2" />
        {kind === 'lan' && <path d="M7 6h10l-2-3H9z" fill="#d2dde7" />}
      </>}
      <path d="M13 12c5 0 7 9 18 9h8" fill="none" stroke="#111820" strokeWidth={round ? 4 : 6} />
      <path d="M13 11c5 0 7 9 18 9h8" fill="none" stroke={color} strokeOpacity=".85" strokeWidth="1.6" />
      <path d="M12 10l7 2-2 4-6-3z" fill={color} stroke="#24303b" strokeWidth=".8" />
    </svg>
  );
}
