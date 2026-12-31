import { RefObject, useEffect, useRef } from 'react'

/** Calls `onStep` when the wheel turns over the control while it has the focus; otherwise the page scrolls as usual */
const useWheelStep = (controlRef: RefObject<HTMLElement>, onStep: (direction: 1 | -1) => void) => {
  const onStepRef = useRef(onStep)
  onStepRef.current = onStep

  // React's wheel listeners are passive, so they can't stop the page from scrolling
  useEffect(() => {
    const control = controlRef.current
    if (!control) return

    const handleWheel = (event: WheelEvent) => {
      // Ctrl zooms, and a sideways scroll has no direction to step in
      if (event.ctrlKey || event.deltaY === 0 || !control.contains(document.activeElement)) return

      event.preventDefault()
      onStepRef.current(event.deltaY > 0 ? -1 : 1)
    }

    control.addEventListener('wheel', handleWheel, { passive: false })

    return () => control.removeEventListener('wheel', handleWheel)
  }, [controlRef])
}

export default useWheelStep
