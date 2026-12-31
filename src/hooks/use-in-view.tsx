import { useEffect, useState } from 'react'

/**
 * Tracks whether an element is within (or within `rootMargin` of) the visible area, including clipping
 * by scrolling ancestors. Returns a callback ref to attach to the element and the current visibility.
 * Falls back to always visible where IntersectionObserver isn't available (e.g. jsdom).
 */
const useInView = <T extends Element>(rootMargin = '0px') => {
  const [element, setElement] = useState<T | null>(null)
  const [isInView, setIsInView] = useState(typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (!element || typeof IntersectionObserver === 'undefined') return

    // Entries are queued in order, so only the last one reflects the current state. Several can arrive at once
    // when React moves the element (e.g. reordering a keyed list): Chromium reports "not intersecting" as the node
    // is detached, then "intersecting" once it's re-inserted. Reading the first would wrongly hide the element.
    const observer = new IntersectionObserver((entries) => setIsInView(entries[entries.length - 1].isIntersecting), {
      rootMargin
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [element, rootMargin])

  return [setElement, isInView] as const
}

export default useInView
