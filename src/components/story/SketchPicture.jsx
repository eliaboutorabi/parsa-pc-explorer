import React, { useEffect, useRef } from 'react';
import SketchPen from './SketchPen';

const names = { sun: 'خورشید', cloud: 'ابر', flowers: 'گل' };

function drawPicture(ctx, marks) {
  ctx.clearRect(0, 0, 480, 228);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function paint(path, fill, stroke, width = 2) {
    const shape = new Path2D(path);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }
  function oval(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, '#c0e2e7');
  sky.addColorStop(1, '#fff2d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 480, 228);
  if (marks.includes('sun')) {
    oval(377, 49, 25, 24, '#ffba4a');
    oval(377, 49, 19, 18, '#ffce65');
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      paint(`M ${377 + 32 * Math.cos(a)} ${49 + 32 * Math.sin(a)} l ${8 * Math.cos(a)} ${8 * Math.sin(a)}`, null, '#e99336', 3);
    }
  }
  if (marks.includes('cloud')) {
    paint('M49 61 Q30 56 40 43 Q44 37 52 39 Q54 22 73 23 Q91 22 95 38 Q112 32 120 43 Q136 43 136 53 Q136 62 123 62 Z', '#fffcf1', '#90afb7', 2);
  }
  paint('M-8 143 Q59 85 120 113 Q175 143 228 109 Q303 62 350 109 Q419 76 489 117 V232 H-8Z', '#8db9a5');
  paint('M-3 148 Q77 114 154 136 T285 139 Q379 104 485 129 V232 H-3Z', '#afd08f');
  paint('M-3 182 Q89 143 202 163 Q324 195 484 152 V230 H-3Z', '#77ae84');
  paint('M226 147 Q239 160 216 173 Q189 191 237 229 H312 Q242 195 254 177 Q275 151 248 145Z', '#e6c99a');
  // Uneven roof, timber and pencil lines keep the little house legible on both pieces of paper.
  paint('M184 101 L230 68 L277 101 L273 148 L187 146Z', '#fff0c5', '#786b55', 3);
  paint('M245 72 L247 50 L258 51 L258 81Z', '#bd7961', '#79574b', 2);
  paint('M175 105 L229 61 L286 100 L279 108 L230 72 L181 111Z', '#d9765d', '#895344', 3);
  paint('M226 145L226 113Q236 109 245 114L245 146Z', '#62918c', '#596e64');
  paint('M196 112 L215 111 L215 128 L197 128Z M251 111 L266 113 L265 128 L251 126Z', '#b9dae0', '#6d8785');
  paint('M205 113 V126 M198 120 L213 119 M258 114 V126', null, '#fff6d8', 2);
  oval(240, 130, 1.7, 2, '#ffdf83');
  paint('M121 143 L124 97 L130 97 L129 143Z', '#98795b');
  paint('M102 109 Q85 91 104 79 Q104 55 124 55 Q145 46 152 68 Q171 70 164 89 Q166 105 148 111 Q123 105 112 113Z', '#729e87', '#5f8977', 2);
  paint('M126 116L128 83 M127 101L140 87 M126 107L116 96', null, '#597f6e');
  for (let i = 0; i < 32; i++) {
    const x = (i * 73 + 9) % 480;
    const y = 173 + ((i * 13) % 53);
    if (x > 205 && x < 312) continue;
    paint(`M${x} ${y}l-3 -5m3 5l4 -8`, null, '#5e987e', 1.5);
  }
  if (marks.includes('flowers')) {
    for (const [x, y, tone] of [[55, 187, '#dd6d86'], [84, 179, '#f7b969'], [103, 199, '#c385bb'], [359, 193, '#f8c668'], [379, 185, '#df7784']]) {
      paint(`M${x} ${y + 15}q3 -6 0 -15`, null, '#407c61', 2);
      for (let i = 0; i < 5; i++) oval(x + 4 * Math.cos(i * 1.2566), y + 4 * Math.sin(i * 1.2566), 3.6, 3.6, tone);
      oval(x, y, 2.3, 2.3, '#ffdf88');
    }
  }
}

export default function SketchPicture({ marks, strokes, onDraw }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    drawPicture(ctx, marks);
    ctx.strokeStyle = ctx.fillStyle = '#583e74';
    ctx.lineWidth = 3;
    for (const line of strokes) {
      ctx.beginPath();
      if (line.length === 1) {
        ctx.arc(...line[0], 1.5, 0, 2 * Math.PI);
        ctx.fill();
      } else {
        ctx.moveTo(...line[0]);
        for (let i = 1; i < line.length; i++) ctx.lineTo(...line[i]);
        ctx.stroke();
      }
    }
  }, [marks, strokes]);
  const additions = marks.map(id => names[id]).join(' و ');
  const description = 'نقاشی خانه و درخت' + (additions ? ' با ' + additions : '') +
    (strokes.length ? `، ${strokes.length.toLocaleString('fa-IR')} خط مداد` : '');
  const paper = <canvas ref={canvas} width="960" height="456" role="img" aria-label={description}>{description}</canvas>;
  return onDraw ? <div className="sketch-sheet">{paper}<SketchPen onStroke={onDraw} /></div> : paper;
}
