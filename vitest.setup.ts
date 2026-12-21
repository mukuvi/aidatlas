import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

class IntersectionObserverMock {
  root = null;
  rootMargin = "";
  thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

if (
  typeof window !== "undefined" &&
  typeof (window as unknown as { IntersectionObserver?: unknown })
    .IntersectionObserver === "undefined"
) {
  (
    window as unknown as {
      IntersectionObserver: typeof IntersectionObserverMock;
    }
  ).IntersectionObserver = IntersectionObserverMock;
  (
    globalThis as unknown as {
      IntersectionObserver: typeof IntersectionObserverMock;
    }
  ).IntersectionObserver = IntersectionObserverMock;
}

if (
  typeof window !== "undefined" &&
  typeof (window as unknown as { ResizeObserver?: unknown }).ResizeObserver ===
    "undefined"
) {
  (
    window as unknown as { ResizeObserver: typeof ResizeObserverMock }
  ).ResizeObserver = ResizeObserverMock;
}

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
