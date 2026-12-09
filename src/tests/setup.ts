import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length() {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

function ensureLocalStorage() {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.setItem === 'function'
    ) {
      return;
    }
  } catch {
    // Node 26 throws/returns undefined when --localstorage-file is omitted
  }
  const fallback = new MemoryStorage();
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'localStorage', {
      value: fallback,
      configurable: true,
      writable: true,
    });
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: fallback,
    configurable: true,
    writable: true,
  });
}

ensureLocalStorage();

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

if (typeof window !== 'undefined' && !('ResizeObserver' in window)) {
  (window as unknown as { ResizeObserver: typeof MockResizeObserver }).ResizeObserver =
    MockResizeObserver;
}

afterEach(() => {
  cleanup();
  try {
    window.localStorage?.clear?.();
  } catch {
    // Ignore storage cleanup errors
  }
});
