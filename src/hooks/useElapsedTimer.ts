import { useCallback, useEffect, useRef, useState } from 'react';
import { formatElapsed } from '@/utils/elapsedTime';

export function useElapsedTimer() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const startedAtRef = useRef<number | null>(null);

  const start = useCallback(() => {
    if (startedAtRef.current != null) {
      return;
    }
    startedAtRef.current = Date.now();
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    const startedAt = startedAtRef.current;
    if (startedAt == null) {
      setRunning(false);
      return;
    }
    setElapsedMs(Date.now() - startedAt);
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    startedAtRef.current = null;
    setElapsedMs(0);
    setRunning(false);
  }, []);

  useEffect(() => {
    if (!running) {
      return;
    }
    const startedAt = startedAtRef.current;
    if (startedAt == null) {
      return;
    }
    const tick = () => {
      setElapsedMs(Date.now() - startedAt);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => {
      clearInterval(id);
    };
  }, [running]);

  return {
    elapsedMs,
    label: formatElapsed(elapsedMs),
    running,
    start,
    stop,
    reset,
  };
}
