import '@testing-library/jest-dom/vitest'
import React from 'react'
import { beforeEach, vi } from 'vitest'

// Recharts' ResponsiveContainer needs these under jsdom, which implements no
// real layout: ResizeObserver to detect size changes and non-zero measurements
// for both the chart container and its axis tick labels. Recharts 3.11.3 measures
// containers via clientWidth/clientHeight instead of getBoundingClientRect, so
// mock all of them (jsdom normally reports 0/undefined for layout properties).
// Re-applied before every test, not just once at file load, since some other
// test file's DOM/global cleanup has been observed to undo a one-time setup.
function installRechartsJsdomPolyfills() {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver

  Element.prototype.getBoundingClientRect = () => ({
    width: 600,
    height: 300,
    top: 0,
    left: 0,
    bottom: 300,
    right: 600,
    x: 0,
    y: 0,
    toJSON() {},
  })

  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 600 })
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 300 })
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 })
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 20 })
}

installRechartsJsdomPolyfills()
beforeEach(installRechartsJsdomPolyfills)

vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    width,
    height,
    className,
  }: {
    src: string
    alt: string
    width?: number
    height?: number
    className?: string
  }) => React.createElement('img', { src, alt, width, height, className }),
}))

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => React.createElement('a', { href, className }, children),
}))

// Resolvers read countries from this module; tests swap in small fixtures via
// vi.mocked(loadCountries) instead of the full bundled snapshot.
vi.mock('@/lib/countries-source', async () => {
  const { sampleCountries } = await import('@/test/fixtures/countries')
  const { filterValidCountries } = await import('@/lib/country-data')
  return { loadCountries: vi.fn(async () => filterValidCountries(sampleCountries)) }
})
