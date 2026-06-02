import { useCallback, useEffect, useRef, useState } from 'react';
import type { PomodoroPhase, PomodoroPersisted, PomodoroSettings } from '../types';
import { playChime } from '../utils/sound';

const STORAGE_KEY = 'studyspace-pomodoro';

const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
};

function loadPersisted(): PomodoroPersisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PomodoroPersisted;
  } catch {
    return null;
  }
}

export function usePomodoro() {
  const saved = loadPersisted();
  const [settings, setSettings] = useState<PomodoroSettings>(
    saved?.settings ?? DEFAULT_SETTINGS,
  );
  const [phase, setPhase] = useState<PomodoroPhase>(saved?.phase ?? 'idle');
  const [remainingMs, setRemainingMs] = useState(
    saved?.remainingMs ?? DEFAULT_SETTINGS.focusMinutes * 60 * 1000,
  );
  const [running, setRunning] = useState(saved?.running ?? false);
  const [completedPomodoros, setCompletedPomodoros] = useState(
    saved?.completedPomodoros ?? 0,
  );
  const [cycleCount, setCycleCount] = useState(saved?.cycleCount ?? 0);
  const endsAtRef = useRef<number | null>(null);
  const runningRef = useRef(running);
  runningRef.current = running;

  const msForPhase = useCallback(
    (p: PomodoroPhase) => {
      switch (p) {
        case 'focus':
          return settings.focusMinutes * 60 * 1000;
        case 'break':
          return settings.breakMinutes * 60 * 1000;
        case 'longBreak':
          return settings.longBreakMinutes * 60 * 1000;
        default:
          return settings.focusMinutes * 60 * 1000;
      }
    },
    [settings],
  );

  const scheduleEnd = useCallback((ms: number) => {
    setRemainingMs(ms);
    endsAtRef.current = runningRef.current ? Date.now() + ms : null;
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        phase,
        remainingMs,
        completedPomodoros,
        cycleCount,
        settings,
        running,
        startedAt: endsAtRef.current,
      }),
    );
  }, [phase, remainingMs, completedPomodoros, cycleCount, settings, running]);

  const advancePhase = useCallback(() => {
    playChime();
    if (phase === 'focus') {
      setCompletedPomodoros((c) => c + 1);
      const nextCycle = cycleCount + 1;
      setCycleCount(nextCycle);
      if (nextCycle >= 4) {
        setPhase('longBreak');
        scheduleEnd(settings.longBreakMinutes * 60 * 1000);
        setCycleCount(0);
      } else {
        setPhase('break');
        scheduleEnd(settings.breakMinutes * 60 * 1000);
      }
    } else {
      setPhase('focus');
      scheduleEnd(settings.focusMinutes * 60 * 1000);
    }
  }, [phase, cycleCount, settings, scheduleEnd]);

  useEffect(() => {
    if (!running || !endsAtRef.current) return;
    const tick = () => {
      if (!endsAtRef.current) return;
      const left = endsAtRef.current - Date.now();
      if (left <= 0) {
        advancePhase();
        return;
      }
      setRemainingMs(left);
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => clearInterval(id);
  }, [running, phase, advancePhase]);

  const start = () => {
    const nextPhase: PomodoroPhase = phase === 'idle' ? 'focus' : phase;
    if (phase === 'idle') setPhase('focus');
    const duration = msForPhase(nextPhase);
    scheduleEnd(duration);
    setRunning(true);
    runningRef.current = true;
    endsAtRef.current = Date.now() + duration;
  };

  const pause = () => {
    if (endsAtRef.current) {
      setRemainingMs(Math.max(0, endsAtRef.current - Date.now()));
    }
    endsAtRef.current = null;
    setRunning(false);
    runningRef.current = false;
  };

  const reset = () => {
    setRunning(false);
    runningRef.current = false;
    setPhase('idle');
    setCycleCount(0);
    endsAtRef.current = null;
    setRemainingMs(settings.focusMinutes * 60 * 1000);
  };

  const updateSettings = (next: Partial<PomodoroSettings>) => {
    setSettings((s) => {
      const merged = { ...s, ...next };
      if (phase === 'idle') {
        setRemainingMs(merged.focusMinutes * 60 * 1000);
      }
      return merged;
    });
  };

  const label =
    phase === 'focus'
      ? '🎯 Focus'
      : phase === 'break'
        ? '☕ Break'
        : phase === 'longBreak'
          ? '🌙 Long Break'
          : 'Idle';

  return {
    phase,
    label,
    formatted: formatTime(remainingMs),
    running,
    completedPomodoros,
    settings,
    start,
    pause,
    reset,
    updateSettings,
  };
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
