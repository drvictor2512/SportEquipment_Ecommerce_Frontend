import { useEffect, useState } from 'react';

export default function useRecoveryCooldown(initialDeadline = 0) {
  const [deadline, setDeadline] = useState(initialDeadline);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (deadline <= Date.now()) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= deadline) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  return {
    remaining: Math.max(0, Math.ceil((deadline - now) / 1000)),
    start: nextDeadline => { setNow(Date.now()); setDeadline(nextDeadline); },
  };
}
