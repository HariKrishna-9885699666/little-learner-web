import { useEffect, useRef, useState } from 'react';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function useAutosave<T>(
  value: T,
  save: (v: T) => Promise<void>,
  delayMs = 800,
): SaveState {
  const [state, setState] = useState<SaveState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initial = useRef(true);

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setState('saving');
    timer.current = setTimeout(() => {
      save(value)
        .then(() => setState('saved'))
        .catch(() => setState('error'));
    }, delayMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, save, delayMs]);

  return state;
}