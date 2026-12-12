import { useEffect, useState } from 'react';

/**
 * Retrasa la propagacion de un valor. Lo usamos en el input de nombre para
 * no lanzar una peticion por pulsacion.
 */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
