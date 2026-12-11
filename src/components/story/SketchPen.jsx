import { useId, useLayoutEffect, useRef, useState } from 'react';

const width = 480, height = 228;
const directions = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const clamp = (value, limit) => Math.max(0, Math.min(limit - 1, Math.round(value)));

export default function SketchPen({ onStroke }) {
  const sheet = useRef(null);
  const pencil = useRef(null);
  const stroke = useRef(null);
  const [cursor, setCursor] = useState([240, 140]);
  const help = useId();

  useLayoutEffect(() => {
    sheet.current.focus({ preventScroll: true });
  }, []);

  function append(point) {
    const points = stroke.current.points;
    const last = points[points.length - 1];
    if (last && last[0] === point[0] && last[1] === point[1]) return;
    points.push(point);
    const dot = sheet.current.createSVGPoint();
    [dot.x, dot.y] = point;
    pencil.current.points.appendItem(dot);
  }

  function start(source, point) {
    stroke.current = { source, points: [] };
    sheet.current.setAttribute('data-drawing', '');
    append(point);
  }

  function end(commit = true) {
    const line = stroke.current;
    if (!line) return;
    stroke.current = null;
    sheet.current.removeAttribute('data-drawing');
    pencil.current.points.clear();
    if (commit) onStroke(line.points);
  }

  function pointerPoint(event) {
    const box = sheet.current.getBoundingClientRect();
    return [clamp((event.clientX - box.left) / box.width * width, width),
      clamp((event.clientY - box.top) / box.height * height, height)];
  }

  function keyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (stroke.current && stroke.current.source !== 'keyboard') return;
    const delta = directions[event.key];
    if (delta) {
      event.preventDefault();
      const point = [clamp(cursor[0] + delta[0] * 5, width), clamp(cursor[1] + delta[1] * 5, height)];
      setCursor(point);
      if (stroke.current) append(point);
    } else if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) stroke.current ? end() : start('keyboard', cursor);
    } else if (event.key === 'Escape' && stroke.current) {
      event.preventDefault();
      end(false);
    }
  }

  return <>
    <svg ref={sheet} viewBox="0 0 480 228" className="sketch-pen" role="group" tabIndex={0}
      aria-label="مداد نقاشیِ رم" aria-describedby={help}
      onKeyDown={keyDown} onBlur={() => { if (stroke.current?.source === 'keyboard') end(); }}
      onPointerDown={event => {
        if (event.button !== 0 || stroke.current) return;
        sheet.current.setPointerCapture(event.pointerId);
        start(event.pointerId, pointerPoint(event));
      }}
      onPointerMove={event => {
        if (stroke.current?.source !== event.pointerId) return;
        const samples = event.nativeEvent.getCoalescedEvents?.() || [];
        for (const sample of samples) append(pointerPoint(sample));
        append(pointerPoint(event));
      }}
      onPointerUp={event => {
        if (stroke.current?.source !== event.pointerId) return;
        append(pointerPoint(event));
        end();
      }}
      onLostPointerCapture={event => { if (stroke.current?.source === event.pointerId) end(); }}>
      <polyline ref={pencil} fill="none" stroke="#583e74" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g className="sketch-pen-cursor" transform={`translate(${cursor.join(' ')})`} aria-hidden="true">
        <circle r="5" fill="none" stroke="#fff" strokeWidth="3" /><circle r="5" fill="none" stroke="#583e74" strokeWidth="1.5" />
      </g>
    </svg>
    <span id={help} className="sketch-pen-help">با پیکان‌ها مداد را جابه‌جا کن. با فاصله، خط را شروع یا تمام کن.</span>
  </>;
}
