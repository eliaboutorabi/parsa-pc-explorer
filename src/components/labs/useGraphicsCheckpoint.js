import { useEffect, useRef, useState } from 'react';

export function useGraphicsCheckpoint(name, initialValue, isValid) {
  const key = 'parsa.graphics.' + name;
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

  useEffect(() => {
    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify(latest.current));
      } catch {
        // Playing still works when a tab has no storage.
      }
    }
    function saveWhenHidden() {
      if (document.hidden) save();
    }
    // Save the last drawn frame when leaving, without writing on every animation tick.
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => {
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', saveWhenHidden);
    };
  }, [key]);
  return [value, setValue];
}
