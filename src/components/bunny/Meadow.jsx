import React, { useEffect, useRef, useState } from 'react';
import { position, STRIDE, TRAIL } from './trail';
import { compareFrames } from './pixelFrames';

const W = 320,
  H = 128,
  FLOOR = 103;
const bunny = [
  '    ##  ##     ',
  '    #w# #w#    ',
  '    #p# #p#    ',
  '    #p# #p#    ',
  '    #ww#ww#    ',
  '   #wwwwwww#   ',
  '  #wwwwwwoww#  ',
  '  #wwwwwwwppn  ',
  '   #wwwwwww#   ',
  '   #rrrrrr#    ',
  ' ###wwrrr#     ',
  '#wwwwwwrw#     ',
  ' #wwwwwsw#     ',
  '  #sswwwww#    ',
  '   ###ww###    ',
];
const rabbitColors = {
  '#': '#493550',
  w: '#fff4e0',
  p: '#f59eaa',
  o: '#302b40',
  n: '#bd696c',
  r: '#e76c4e',
  s: '#e2c9cb',
};
const star = ['   a   ', '   y   ', '  ywy  ', 'aywwwya', '  ywy  ', '   y   ', '   a   '];
const shine = { a: '#ffc05e', y: '#ffdf79', w: '#fff8cf' };
const unknownStar = [' qqq ', 'q   q', 'q    ', ' qq  ', '  q  ', '     ', '  q  '];
const unknownInk = { q: '#e0dfee' };
function paint(ctx, rows, colors, x, y) {
  rows.forEach((row, j) =>
    [...row].forEach((k, i) => {
      if (colors[k]) {
        ctx.fillStyle = colors[k];
        ctx.fillRect(x + i, y + j, 1, 1);
      }
    }),
  );
}
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function hills(ctx, width, offset, base, height, color) {
  for (let x = 0; x < width; x += 2) {
    const a = (x + offset) / 42;
    const y = base + Math.sin(a) * height + Math.cos(a * 1.8) * height * 0.4;
    rect(ctx, color, x, y, 2, H - Math.floor(y));
  }
}
function pine(ctx, x, y, size, color) {
  for (let row = 0; row < 3; row++) {
    const width = (row + 2) * size;
    for (let j = 0; j < width; j += 2)
      rect(ctx, color, x - Math.floor(j / 2), y + row * size + j, j + 2, 2);
  }
  rect(ctx, color, x - 1, y + size * 5, 3, size * 2);
}
function house(ctx, x) {
  rect(ctx, '#4c354e', x - 13, FLOOR - 24, 27, 24);
  rect(ctx, '#ca9576', x - 11, FLOOR - 22, 23, 22);
  rect(ctx, '#795060', x + 6, FLOOR - 34, 4, 12);
  for (let i = 0; i < 14; i++)
    rect(ctx, i % 4 === 0 ? '#c86558' : '#a24d53', x - i - 3, FLOOR - 36 + i, 2 * i + 5, 1);
  rect(ctx, '#503749', x - 8, FLOOR - 13, 8, 13);
  rect(ctx, '#ffda80', x + 3, FLOOR - 18, 7, 8);
  rect(ctx, '#975f51', x + 6, FLOOR - 18, 1, 8);
  rect(ctx, '#975f51', x + 3, FLOOR - 14, 7, 1);
}
function draw(ctx, run, grid, checkpointStop) {
  const width = ctx.canvas.width;
  const pos = position(run);
  const startX = 27;
  const homeX = TRAIL.length * STRIDE;
  const endOfTrail = Math.max(0, startX + homeX + 22 - width);
  const camera = Math.round(Math.min(endOfTrail, Math.max(0, startX + pos.x - width * 0.42)));
  const at = (world) => Math.round(startX + world - camera);
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR);
  sky.addColorStop(0, '#343663');
  sky.addColorStop(0.57, '#a58ab1');
  sky.addColorStop(1, '#ffbf99');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, H);
  for (let i = 0; i < 33; i++) {
    const x = (i * 61 + 31) % W,
      y = (i * 37 + 13) % 54;
    rect(ctx, '#ffe4be', x, y, 1, i % 6 === 0 ? 3 : 1);
    if (i % 6 === 0) rect(ctx, '#ffe4be', x - 1, y + 1, 3, 1);
  }
  for (let y = -10; y <= 10; y++) {
    const half = Math.floor(Math.sqrt(100 - y * y));
    rect(ctx, '#ffdfac', Math.round(width * (width < W ? 0.31 : 0.64)) - half, 26 + y, 2 * half + 1, 1);
  }
  hills(ctx, width, camera * 0.15, 66, 7, '#92749b');
  hills(ctx, width, camera * 0.28, 77, 10, '#725d86');
  for (let i = -1; i < 18; i++)
    pine(ctx, i * 26 - (Math.round(camera * 0.4) % 26), 60 + ((i * i) % 9), 4, '#665a7c');
  hills(ctx, width, camera * 0.6, 89, 4, '#4d7676');
  for (let i = -1; i < 14; i++)
    pine(ctx, i * 33 - (Math.round(camera * 0.66) % 33), 64 + ((i * i) % 8), 5, '#386666');
  rect(ctx, '#537451', 0, FLOOR, width, 25);
  rect(ctx, '#b7cb78', 0, FLOOR, width, 2);
  rect(ctx, '#82975a', 0, FLOOR + 2, width, 4);
  for (let i = 0; i < 65; i++) {
    const x = (((i * 47 - camera) % W) + W) % W,
      y = FLOOR + 7 + ((i * 31) % 18);
    rect(ctx, i % 2 ? '#6b865a' : '#425e50', x, y, 4, 1);
  }
  for (let i = -2; i < 34; i++) {
    const x = i * 18 - (camera % 18),
      y = FLOOR - 1;
    rect(ctx, '#53794e', x, y - 3, 1, 4);
    rect(ctx, i % 3 ? '#fcce86' : '#f7abb0', x - 1, y - 4, 3, 2);
  }
  house(ctx, at(homeX + 4));
  TRAIL.forEach(({ rock, star: height }, i) => {
    const x = at(STRIDE * (i + 0.5));
    if (x < -12 || x > width + 12) return;
    rect(ctx, '#565264', x - 8, FLOOR - rock + 4, 16, rock - 4);
    rect(ctx, '#807489', x - 6, FLOOR - rock + 2, 12, rock - 3);
    rect(ctx, '#aea0ab', x - 4, FLOOR - rock, 8, 3);
    rect(ctx, '#6b6576', x + 3, FLOOR - rock + 5, 5, rock - 5);
    const collected = run.collectedStars[i];
    if (collected === null) {
      rect(ctx, '#57566b', x - 4, FLOOR - height - 4, 9, 9);
      paint(ctx, unknownStar, unknownInk, x - 2, FLOOR - height - 3);
    } else if (!collected && !(i === run.stop && run.caught)) {
      paint(ctx, star, shine, x - 3, FLOOR - height - 3);
    }
  });
  if (checkpointStop != null) {
    const flagX = at(checkpointStop * STRIDE) - 6;
    rect(ctx, '#503b5c', flagX, FLOOR - 26, 2, 26);
    for (let row = 0; row < 8; row++) {
      rect(ctx, '#d4a5f0', flagX + 2, FLOOR - 26 + row, 9 - Math.abs(3 - row) * 2, 1);
    }
  }
  const x = at(pos.x),
    y = FLOOR - pos.y;
  rect(ctx, '#465b50', x - 6, FLOOR, 13, 2);
  paint(ctx, bunny, rabbitColors, x - 7, y - bunny.length);
  if (run.phase === 'bump') {
    const edge = at(STRIDE * (run.stop + .5)) - 8;
    // Three short marks show the point where the rabbit met the stone.
    rect(ctx, '#ffdd85', edge + 3, y - 2, 1, 1);
    rect(ctx, '#ffdd85', edge + 4, y - 4, 2, 2);
    rect(ctx, '#ffdd85', edge + 5, y, 3, 1);
    rect(ctx, '#ffdd85', edge + 3, y + 2, 1, 1);
    rect(ctx, '#ffdd85', edge + 4, y + 3, 2, 2);
  }
  if (run.phase === 'air' && run.caught) {
    const spread = Math.floor(run.frame / 3);
    paint(ctx, star, shine, x - spread - 4, y - 18 - spread);
    rect(ctx, '#fff0bb', x + spread + 4, y - 14, 2, 2);
  }
  if (grid) {
    for (let gx = at(0) % 8; gx < width; gx += 8) rect(ctx, '#ffffff40', gx, 0, 1, H);
    for (let gy = FLOOR % 8; gy < H; gy += 8) rect(ctx, '#ffffff40', 0, gy, width, 1);
    rect(ctx, '#ffea8e', x, y, 2, 2);
  }
  return { x, y, camera };
}

function snapshot(ctx, run, feet) {
  return { run, feet, image: ctx.getImageData(0, 0, ctx.canvas.width, H) };
}

export default function Meadow({ run, grid, checkpointStop, onPixelFrame }) {
  const ref = useRef(null);
  const history = useRef(null);
  const [width, setWidth] = useState(W);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width < 460 ? 196 : W);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const ctx = ref.current.getContext('2d', onPixelFrame ? { willReadFrequently: true } : undefined);
    if (!ctx) return;
    const feet = draw(ctx, run, grid, checkpointStop);
    if (!onPixelFrame) return;
    const now = snapshot(ctx, run, feet);
    const last = history.current;
    let before = now;
    if (last && run.phase !== 'ready') {
      before = run === last.now.run ? last.before : last.now;
      if (before.image.width !== width) {
        // Recreate the previous frame with the new camera when the meadow resizes.
        const scratch = document.createElement('canvas');
        scratch.width = width;
        scratch.height = H;
        const previous = scratch.getContext('2d', { willReadFrequently: true });
        before = snapshot(previous, before.run, draw(previous, before.run, false, checkpointStop));
      }
    }
    history.current = { before, now };
    onPixelFrame(compareFrames(before, now));
  }, [run, grid, width, checkpointStop, onPixelFrame]);
  return <canvas aria-hidden="true" width={width} height={H} ref={ref} />;
}
