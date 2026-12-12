import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// ─── Teardown ────────────────────────────────────────────────────────────────

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

beforeEach(() => {
  vi.resetAllMocks()
})

// ─── Observers ───────────────────────────────────────────────────────────────

class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null
  readonly rootMargin: string = ''
  readonly scrollMargin: string = ''
  readonly thresholds: ReadonlyArray<number> = []
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn((): IntersectionObserverEntry[] => [])
}

class MockResizeObserver implements ResizeObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}

class MockMutationObserver implements MutationObserver {
  observe = vi.fn()
  disconnect = vi.fn()
  takeRecords = vi.fn((): MutationRecord[] => [])
}

vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
vi.stubGlobal('ResizeObserver', MockResizeObserver)
vi.stubGlobal('MutationObserver', MockMutationObserver)

// ─── window.matchMedia ────────────────────────────────────────────────────────

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn((query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })),
})

// ─── window.scrollTo / Element.scrollTo / scrollIntoView ─────────────────────

window.scrollTo = vi.fn()
window.scrollBy = vi.fn()
window.scroll = vi.fn()

Element.prototype.scrollTo = vi.fn()
Element.prototype.scrollBy = vi.fn()
Element.prototype.scrollIntoView = vi.fn()

// ─── Pointer capture (Radix UI / floating-ui) ────────────────────────────────

Element.prototype.hasPointerCapture = vi.fn(() => false)
Element.prototype.setPointerCapture = vi.fn()
Element.prototype.releasePointerCapture = vi.fn()

// ─── URL ──────────────────────────────────────────────────────────────────────

window.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
window.URL.revokeObjectURL = vi.fn()

// ─── window.location ─────────────────────────────────────────────────────────

Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    ...window.location,
    assign: vi.fn(),
    replace: vi.fn(),
    reload: vi.fn(),
    href: 'http://localhost/',
    origin: 'http://localhost',
  },
})

// ─── Storage ─────────────────────────────────────────────────────────────────

const createStorageMock = (): Storage => {
  const store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach((key) => delete store[key])
    }),
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    get length() {
      return Object.keys(store).length
    },
  }
}

Object.defineProperty(window, 'localStorage', {
  writable: true,
  value: createStorageMock(),
})

Object.defineProperty(window, 'sessionStorage', {
  writable: true,
  value: createStorageMock(),
})
