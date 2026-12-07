// Distances are in meadow pixels. Every hop uses the same clock in both play modes.
export const HOP_FRAMES = 24;
export const STRIDE = 68;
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
  const distance = Math.abs(STRIDE * (t - 0.5));
  const { rock, star } = TRAIL[run.stop];
  if (distance < 10 && lift <= rock) {
    return { ...run, phase: 'bump', nextPower: null, frame: 0, lift: 0 };
  }
  const caughtNow = !run.caught && distance < 7 && Math.abs(lift + 9 - star) <= 7;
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
