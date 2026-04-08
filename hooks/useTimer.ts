import { useState, useEffect, useRef } from "react";
import { parseISO } from "date-fns";

export function useTimer(startTimeISO: string | null) {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!startTimeISO) {
      setElapsed(0);
      return;
    }

    const startMs = parseISO(startTimeISO).getTime();

    const tick = () => {
      const now = Date.now();
      setElapsed(Math.floor((now - startMs) / 1000));
    };

    tick();
    intervalRef.current = setInterval(tick, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startTimeISO]);

  return elapsed;
}
