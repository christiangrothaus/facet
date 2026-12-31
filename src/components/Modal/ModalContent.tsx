import { animate, useMotionValue, useReducedMotionConfig } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { MODAL_RESIZE_DURATION_S } from '../../constants/modal'
import { ModalContentWrapper } from './Modal.styles'

type ModalContentProps = {
  children?: React.ReactNode
  /**
   * Animates the content's height (and with it the centered modal's size and position) when it changes.
   * Turn it off for modals with a fixed size.
   */
  animateHeight?: boolean
}

export const ModalContent = ({ children, animateHeight = true }: ModalContentProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const height = useMotionValue<number | 'auto'>('auto')
  // animate() on motion values ignores MotionConfig, so the "Reduce Motion" setting has to be checked here
  const shouldReduceMotion = useReducedMotionConfig() ?? false

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current
    const inner = innerRef.current
    if (!animateHeight || !wrapper || !inner || typeof ResizeObserver === 'undefined') return

    let hasMeasured = false
    // The observer fires before paint, so the wrapper keeps its old height until the animation takes over
    const observer = new ResizeObserver(() => {
      const style = getComputedStyle(wrapper)
      const target = inner.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
      if (target === height.get()) return

      // The first measurement jumps there, so the modal doesn't grow from nothing as it opens
      if (!hasMeasured || shouldReduceMotion) {
        hasMeasured = true
        height.set(target)
        return
      }

      // Hide the scrollbar while resizing, or it flashes in while the content is taller than the wrapper.
      // Its gutter stays reserved, so this doesn't resize the content and set off the observer again.
      wrapper.style.overflowY = 'hidden'
      animate(height, target, {
        duration: MODAL_RESIZE_DURATION_S,
        ease: 'easeOut',
        onComplete: () => {
          wrapper.style.overflowY = ''
        }
      })
    })
    observer.observe(inner)
    return () => observer.disconnect()
  }, [animateHeight, height, shouldReduceMotion])

  return (
    <ModalContentWrapper ref={wrapperRef} $animateHeight={animateHeight} style={animateHeight ? { height } : undefined}>
      <div ref={innerRef}>{children}</div>
    </ModalContentWrapper>
  )
}
