import { useCallback, useEffect, useRef, useState } from 'react';

export default function useRaceClock(active, finish) {
  const panel = useRef(null);
  const clock = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function change() {
      setReduced(media.matches);
      if (media.matches) setRunning(false);
    }
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    if (!running || !active) return;
    let timer;
    let onScreen = !window.IntersectionObserver;
    function sync() {
      clearInterval(timer);
      if (!onScreen || document.hidden) return;
      const start = performance.now() - clock.current;
      timer = window.setInterval(() => {
        clock.current = Math.min(finish, performance.now() - start);
        setElapsed(clock.current);
        if (clock.current === finish) setRunning(false);
      }, 40);
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRect.height > 0;
      sync();
    });
    observer?.observe(panel.current);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearInterval(timer);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [active, running, finish]);

  const seek = useCallback(value => {
    setRunning(false);
    clock.current = Math.min(finish, value);
    setElapsed(clock.current);
  }, [finish]);

  const play = useCallback(() => {
    if (clock.current >= finish) seek(0);
    setRunning(true);
  }, [finish, seek]);
  const pause = useCallback(() => setRunning(false), []);

  return { panel, elapsed, running, reduced, seek, play, pause };
}
