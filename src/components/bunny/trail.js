// Distances are in meadow pixels. Every hop uses the same clock in both play modes.
export const HOP_FRAMES = 24;
export const STRIDE = 68;
const STAR_REACH = 7;
export const HEIGHTS = [16, 30, 45];
export const TRAIL = [
  { rock: 8, star: 39 },
  { rock: 20, star: 54 },
  { rock: 7, star: 25 },
  { rock: 23, star: 54 },
];

export function newRun(stars = 0) {
  return {
    stop: 0,
    frame: 0,
    lift: 0,
    phase: 'ready',
    power: 1,
    nextPower: null,
    stars,
    caught: false,
    lastCaught: false,
    lastSum: null,
  };
}

export function position(run) {
  const t = run.frame / HOP_FRAMES;
  return { x: STRIDE * (run.stop + t), y: run.lift };
}

function offsetFromStar(frame) {
  return STRIDE * (frame / HOP_FRAMES - 0.5);
}

// Before the rabbit passes the star, this jump can still earn a point.
export function pointsOnJump(run) {
  if (run.phase === 'ready') return null;
  if (run.phase === 'bump') return 0;
  if (run.phase !== 'air') return Number(run.lastCaught);
  if (run.caught) return 1;
  return offsetFromStar(run.frame) >= STAR_REACH ? 0 : null;
}

export function jump(run, power, buffer = false) {
  if (run.phase === 'home') return run;
  if (run.phase === 'air') {
    if (buffer && run.stop + 1 < TRAIL.length) return { ...run, nextPower: power };
    return run;
  }
  return { ...run, frame: 0, lift: 0, phase: 'air', power, nextPower: null, caught: false };
}

export function tick(run) {
  if (run.phase === 'land' && run.nextPower !== null) return jump(run, run.nextPower);
  if (run.phase !== 'air') return run;
  const frame = run.frame + 1;
  const t = frame / HOP_FRAMES;
  const lift = Math.round(4 * HEIGHTS[run.power] * t * (1 - t));
  const distance = Math.abs(offsetFromStar(frame));
  const { rock, star } = TRAIL[run.stop];
  if (distance < 10 && lift <= rock) {
    return { ...run, phase: 'bump', nextPower: null, frame: 0, lift: 0 };
  }
  const caughtNow = !run.caught && distance < STAR_REACH && Math.abs(lift + 9 - star) <= STAR_REACH;
  if (frame === HOP_FRAMES) {
    const stop = run.stop + 1;
    return {
      ...run,
      stop,
      lastCaught: run.caught,
      caught: false,
      phase: stop === TRAIL.length ? 'home' : 'land',
      frame: 0,
      lift: 0,
    };
  }
  return {
    ...run,
    frame,
    lift,
    caught: run.caught || caughtNow,
    stars: run.stars + Number(caughtNow),
    lastSum: caughtNow ? run.stars : run.lastSum,
  };
}
