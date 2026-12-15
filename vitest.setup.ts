import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Sin `globals: true` el auto-cleanup de Testing Library no se engancha solo.
afterEach(cleanup);

// jsdom no implementa ResizeObserver y los `rc-*` que hay debajo de antd
// (Select, Pagination) lo instancian al montar.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
