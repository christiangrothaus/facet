import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import useInView from '../use-in-view'

type ObserverCallback = (entries: Array<Pick<IntersectionObserverEntry, 'isIntersecting'>>) => void

let observerCallback: ObserverCallback | undefined

class MockIntersectionObserver {
  constructor(callback: ObserverCallback) {
    observerCallback = callback
  }
  observe() {}
  disconnect() {}
}

const TestComponent = () => {
  const [ref, isInView] = useInView<HTMLDivElement>()
  return <div ref={ref}>{isInView ? 'visible' : 'hidden'}</div>
}

describe('useInView', () => {
  beforeEach(() => {
    observerCallback = undefined
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('uses the latest entry when several are delivered at once', () => {
    render(<TestComponent />)

    act(() => observerCallback?.([{ isIntersecting: true }]))
    expect(screen.getByText('visible')).toBeInTheDocument()

    // Element moved in the DOM: detached (not intersecting) then re-inserted (intersecting) in one batch
    act(() => observerCallback?.([{ isIntersecting: false }, { isIntersecting: true }]))
    expect(screen.getByText('visible')).toBeInTheDocument()

    act(() => observerCallback?.([{ isIntersecting: true }, { isIntersecting: false }]))
    expect(screen.getByText('hidden')).toBeInTheDocument()
  })
})
