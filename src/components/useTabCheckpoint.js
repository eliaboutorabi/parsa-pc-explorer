import { useEffect, useLayoutEffect, useRef, useState } from 'react';

function store(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Playing still works when a tab has no storage.
  }
}

export function useTabCheckpoint(key, initialValue, isValid, { saveOnChange = false } = {}) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(key));
      if (isValid(saved)) return saved;
    } catch {
      // Browsers can disable tab storage.
    }
    return initialValue;
  });
  const latest = useRef(value);
  latest.current = value;
  const lastStored = useRef(value);

  useLayoutEffect(() => {
    if (saveOnChange && lastStored.current !== value) {
      store(key, value);
      lastStored.current = value;
    }
  }, [key, value, saveOnChange]);

  useEffect(() => {
    if (saveOnChange) return;
    const save = () => store(key, latest.current);
    function saveWhenHidden() {
      if (document.hidden) save();
    }
    // Save the latest turn when leaving, without writing on every animation frame.
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', saveWhenHidden);
    };
  }, [key, saveOnChange]);
  return [value, setValue];
}
