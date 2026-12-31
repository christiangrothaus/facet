import { MotionConfig } from 'motion/react'
import { ReactNode, useEffect } from 'react'

type Props = {
  reducedMotion: boolean
  children: ReactNode
}

/**
 * Turns motion off while `reducedMotion` is set: motion components skip transform and layout
 * animations, and `data-reduced-motion` on the root turns off CSS transitions (see GlobalStyle).
 */
const ReducedMotionProvider = ({ reducedMotion, children }: Props) => {
  useEffect(() => {
    document.documentElement.toggleAttribute('data-reduced-motion', reducedMotion)
  }, [reducedMotion])

  return <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>{children}</MotionConfig>
}

export default ReducedMotionProvider
