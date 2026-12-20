import { useEffect, useState } from 'react';

export function AnimatedNumber({ value, decimals = 0, suffix = '', duration = 650 }) {
  const [display, setDisplay] = useState(value === null || value === undefined ? null : 0);

  useEffect(() => {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
      setDisplay(null);
      return;
    }

    const target = Number(value);
    const startTime = performance.now();
    let frameId;

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  if (display === null) return <span>—</span>;

  return (
    <span>
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display)}
      {suffix}
    </span>
  );
}
