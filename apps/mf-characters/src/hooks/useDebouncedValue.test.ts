import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from './useDebouncedValue';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

const render = (initial: string) =>
  renderHook(({ value }) => useDebouncedValue(value, 350), {
    initialProps: { value: initial },
  });

describe('useDebouncedValue', () => {
  it('devuelve el valor inicial sin esperar', () => {
    const { result } = render('rick');

    expect(result.current).toBe('rick');
  });

  it('no propaga el valor nuevo hasta que se cumple el delay', () => {
    const { result, rerender } = render('');

    rerender({ value: 'rick' });
    act(() => {
      vi.advanceTimersByTime(349);
    });
    expect(result.current).toBe('');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('rick');
  });

  it('reinicia la cuenta en cada pulsacion: solo propaga la ultima', () => {
    const { result, rerender } = render('');

    for (const value of ['r', 'ri', 'ric', 'rick']) {
      rerender({ value });
      act(() => {
        vi.advanceTimersByTime(200);
      });
    }

    // 800ms escribiendo y ni una sola propagacion: eso es una peticion
    // ahorrada por cada tecla.
    expect(result.current).toBe('');

    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(result.current).toBe('rick');
  });
});
