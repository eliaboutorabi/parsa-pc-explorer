import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Antenna, ArrowLeft, AudioWaveform, Building2, Cable, CircleDot, Laptop, Lightbulb, MapPin,
  Network, Plug, Radio, RadioReceiver, RadioTower, Router, Satellite, SatelliteDish,
  ScanLine, Server, Smartphone, Tag, Waves,
} from 'lucide-react';
import { linkMedia } from '../../data/messageRoutes';

const devices = {
  laptop: Laptop, phone: Smartphone, server: Server, router: Router, building: Building2,
  switch: Network, tag: Tag, infrared: ScanLine, plug: Plug, antenna: Antenna, modem: RadioReceiver,
  tower: RadioTower, dish: SatelliteDish, satellite: Satellite, station: MapPin, repeater: AudioWaveform,
};
const mediumIcons = { radio: Radio, near: CircleDot, wire: Cable, light: Lightbulb, fiber: Waves, network: Network };
const fa = (n) => n.toLocaleString('fa-IR');

function stopHeight(route, i) {
  if (route.scene === 'space') return i === 1 ? 30 : 92;
  if (route.scene === 'sea') return i === 1 ? 99 : 55;
  if (route.scene === 'radio' && i > 0 && i < route.stops.length - 1) return 42;
  return 59;
}

function interpolate(a, b, t) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function pointOnLeg(points, progress) {
  const f = progress * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(f));
  return interpolate(points[index], points[index + 1], f - index);
}

function positionPackets(packets, legs, stops) {
  const placed = [];
  packets.forEach(({ progress, status }, index) => {
    if (status === 'queued' || status === 'arrived') return;
    const along = progress * legs.length;
    const leg = Math.min(legs.length - 1, Math.floor(along));
    const points = legs[leg];
    const point = pointOnLeg(points, along - leg);
    const distanceToDevice = Math.min(...[points[0], points.at(-1)].map(p => Math.hypot(point.x - p.x, point.y - p.y)));
    const lift = Math.min(26, Math.max(0, (32 - distanceToDevice) * 2));
    // Numbers ride the link. Move only the label when a device or another number occupies its place.
    const above = point.y - lift;
    const below = point.y + Math.max(lift, 19);
    const slots = [above, below, above - 19, below + 19, above - 38].map(y => Math.max(10, Math.min(116, y)));
    const labelY = slots.find(y => {
      const clearsStops = stops.every(stop => {
        // Measure from the station's centre to the nearest edge of the 18 × 16 badge.
        const dx = Math.max(0, Math.abs(point.x - stop.x) - 9);
        const dy = Math.max(0, Math.abs(y - stop.y) - 8);
        return Math.hypot(dx, dy) >= 19;
      });
      return clearsStops && placed.every(other => Math.abs(point.x - other.x) >= 20 || Math.abs(y - other.labelY) >= 18);
    }) ?? slots[0];
    placed.push({ ...point, index, status, labelY });
  });
  return placed;
}

function Landscape({ scene, shores }) {
  if (scene === 'space') return (
    <>
      <path className="route-ground" d="M0 110Q150 75 300 99T600 94V126H0Z" />
      {[22, 83, 158, 239, 310, 382, 467, 552].map((x, i) =>
        <circle className="route-star" key={x} cx={x} cy={8 + (i * 13) % 37} r={i % 3 ? 1.6 : 2.4} />)}
    </>
  );
  if (shores) {
    const [right, left] = shores;
    const span = right - left;
    const x = fraction => left + fraction * span;
    return <>
      <svg x={left} width={span} height="126" viewBox="0 0 600 126" preserveAspectRatio="none">
        <path className="route-water" d="M0 76Q25 70 50 76T100 76T150 76T200 76T250 76T300 76T350 76T400 76T450 76T500 76T550 76T600 76V126H0Z" />
      </svg>
      <path className="route-ground" d={`M0 89 Q${left / 2} 71 ${left} 64
        C${x(.08)} 65 ${x(.13)} 99 ${x(.27)} 107 Q${x(.5)} 121 ${x(.73)} 107
        C${x(.87)} 99 ${x(.92)} 65 ${right} 64 Q${(600 + right) / 2} 71 600 89V126H0Z`} />
    </>;
  }
  if (scene === 'radio' || scene === 'land') return (
    <path className="route-ground" d="M0 109 75 78 127 92 223 49 297 94 353 64 407 94 467 73 600 113V126H0Z" />
  );
  return <path className="route-ground" d="M0 95H56V79L74 68 92 79V95H168V81H190V95H392V78L410 65 429 78V95H510V79H528V95H600V126H0Z" />;
}

export default function MessageRouteMap({ route, packets, children }) {
  const count = route.stops.length;
  const map = useRef(null);
  const [layout, setLayout] = useState({ width: 600, stackedStops: false });
  useLayoutEffect(() => {
    const element = map.current;
    function fitMap() {
      const available = element.clientWidth;
      if (!available) return;
      const font = parseFloat(getComputedStyle(element).fontSize);
      // Keep the devices legible at the reader’s text size, with space between each pair.
      const width = Math.min(600, Math.max(count * 55, Math.round(available * 16 / font)));
      const stackedStops = available < count * 5.8 * font;
      setLayout(old => old.width === width && old.stackedStops === stackedStops ? old : { width, stackedStops });
    }
    fitMap();
    const observer = new ResizeObserver(fitMap);
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);
  const points = route.stops.map((_, i) => ({ x: layout.width * (1 - (i + .5) / count), y: stopHeight(route, i) }));
  const shores = ['sea', 'mixed'].includes(route.scene) ? points
    .filter((_, i) => route.stops[i][0] === 'station')
    .map(point => point.x * 600 / layout.width) : null;
  const legs = route.links.map((medium, i) => {
    const start = points[i], end = points[i + 1];
    if (medium === 'subsea' && route.scene === 'mixed') {
      return [start, { ...interpolate(start, end, .23), y: 96 }, { ...interpolate(start, end, .77), y: 96 }, end];
    }
    if (route.scene === 'sea') {
      const outward = i === 0;
      const shore = outward ? start : end;
      const repeater = outward ? end : start;
      const slope = [shore, { ...interpolate(shore, repeater, .18), y: 76 },
        { ...interpolate(shore, repeater, .48), y: 101 }, repeater];
      return outward ? slope : slope.reverse();
    }
    return [start, end];
  });
  const visiblePackets = positionPackets(packets, legs, points);

  return (
    <div ref={map} className={`route-map map-${route.scene}${layout.stackedStops ? ' has-stop-key' : ''}`}>
      <svg className="route-drawing" viewBox={`0 0 ${layout.width} 126`} aria-hidden="true">
        <g transform={`scale(${layout.width / 600} 1)`}><Landscape scene={route.scene} shores={shores} /></g>
        {legs.map((leg, i) => {
          const kind = linkMedia[route.links[i]].kind;
          const middle = pointOnLeg(leg, .5);
          const next = pointOnLeg(leg, .51);
          const angle = Math.atan2(next.y - middle.y, next.x - middle.x) * 180 / Math.PI;
          return (
            <g key={i} className={`route-link medium-${kind}`}>
              <polyline points={leg.map(p => `${p.x},${p.y}`).join(' ')} />
              <path d="M-3 -3L1 0 -3 3" transform={`translate(${middle.x} ${middle.y}) rotate(${angle})`} />
            </g>
          );
        })}
        {route.stops.map(([symbol], i) => {
          const Icon = devices[symbol] || Server;
          return (
            <g className="route-node" key={i} transform={`translate(${points[i].x} ${points[i].y})`}>
              <circle r="18.5" />
              <Icon x="-10.5" y="-10.5" width="21" height="21" strokeWidth="1.8" />
            </g>
          );
        })}
        {visiblePackets.map(({ x, y, labelY, index, status }) => Math.abs(labelY - y) > 8 &&
          <g key={index} className={`route-packet-pin is-${status}`} transform={`translate(${x} ${y})`}>
            <line y2={labelY - y} /><circle r="2.5" />
          </g>
        )}
        {visiblePackets.map(({ x, y, labelY, index, status }) => {
          const offset = labelY - y;
          return (
            <g key={index} className={`route-envelope is-${status}`} transform={`translate(${x} ${y})`}>
              <g transform={`translate(0 ${offset})`}>
                <rect x="-9" y="-8" width="18" height="16" rx="4" />
                <text y="4.5" textAnchor="middle">{fa(index + 1)}</text>
              </g>
            </g>
          );
        })}
      </svg>
      {children}
      {layout.stackedStops && <div className="route-key-head" aria-hidden="true"><span>ایستگاه</span><span>راه بعدی</span></div>}
      <ol className="route-stops" aria-label="ایستگاه‌ها به ترتیب سفر" style={{ '--stops': count }}>
        {route.stops.map(([symbol, label], i) => {
          const medium = linkMedia[route.links[i]];
          const Icon = medium ? mediumIcons[medium.kind] : null;
          const Device = devices[symbol] || Server;
          return (
            <li key={label}>
              <strong>{layout.stackedStops && <Device size={18} aria-hidden="true" />}{label}</strong>
              {medium
                ? <span className={`route-hop medium-${medium.kind}`}>
                    <Icon size={13} aria-hidden="true" /><span className="sr-only">از راه </span>{medium.label}<span className="sr-only"> به {route.stops[i + 1][1]}</span><ArrowLeft size={12} aria-hidden="true" />
                  </span>
                : <span className="route-end">مقصد</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
