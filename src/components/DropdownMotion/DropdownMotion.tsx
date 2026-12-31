import { Placement } from '@floating-ui/react'
import { motion, useIsPresent } from 'motion/react'
import { CSSProperties, ReactNode, Ref } from 'react'
import {
  DROPDOWN_ANIMATION_DURATION_S,
  DROPDOWN_ANIMATION_OFFSET_PX,
  DROPDOWN_ANIMATION_SCALE
} from '../../constants/dropdown'

type Side = 'top' | 'bottom' | 'left' | 'right'

// Grow out of the side facing the trigger
const TRANSFORM_ORIGINS: Record<Side, string> = {
  top: 'bottom center',
  bottom: 'top center',
  left: 'center right',
  right: 'center left'
}

// Start slightly towards the trigger
const OFFSETS: Record<
  Side,
  {
    x?: number
    y?: number
  }
> = {
  top: { y: DROPDOWN_ANIMATION_OFFSET_PX },
  bottom: { y: -DROPDOWN_ANIMATION_OFFSET_PX },
  left: { x: DROPDOWN_ANIMATION_OFFSET_PX },
  right: { x: -DROPDOWN_ANIMATION_OFFSET_PX }
}

type Props = {
  /** Receives Floating UI's ref, its position styles go in `style` */
  floatingRef: Ref<HTMLDivElement>
  style: CSSProperties
  /** The resolved placement, after Floating UI flipped it */
  placement: Placement
  children: ReactNode
}

/**
 * Animates a floating dropdown in and out. Render it as the direct child of `AnimatePresence`.
 * The ref is a regular prop, since Motion warns about refs on direct `AnimatePresence` children under React 18.
 */
const DropdownMotion = ({ floatingRef, style, placement, children }: Props) => {
  const isPresent = useIsPresent()
  const side = placement.split('-')[0] as Side
  const hidden = {
    opacity: 0,
    scale: DROPDOWN_ANIMATION_SCALE,
    ...OFFSETS[side]
  }

  return (
    // While exiting, the menu is hidden from assistive tech and ignores clicks
    <div
      ref={floatingRef}
      style={{
        ...style,
        pointerEvents: isPresent ? undefined : 'none'
      }}
      aria-hidden={isPresent ? undefined : true}
    >
      <motion.div
        style={{ transformOrigin: TRANSFORM_ORIGINS[side] }}
        initial={hidden}
        animate={{
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0
        }}
        exit={hidden}
        transition={{ duration: DROPDOWN_ANIMATION_DURATION_S }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default DropdownMotion
