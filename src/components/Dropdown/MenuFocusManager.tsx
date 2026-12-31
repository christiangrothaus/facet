import { FloatingContext, FloatingFocusManager, useFloatingTree } from '@floating-ui/react'
import { useIsPresent } from 'motion/react'
import { ReactElement, useLayoutEffect, useMemo } from 'react'
import { getLayersAboveModal } from '../../utils/modal-layers'
import { getInitialFocus } from './popup-focus'

type Props = {
  context: FloatingContext
  /** Whether the keyboard opened the menu, which then gets the focus outside a modal too */
  isOpenedByKeyboard?: boolean
  children: ReactElement
}

/**
 * Moves the focus into a menu that the keyboard opened, or that is in a modal, which keeps the focus inside so the
 * keyboard couldn't reach it
 */
const MenuFocusManager = ({ context, isOpenedByKeyboard = false, children }: Props) => {
  const isPresent = useIsPresent()
  // Only modals have a floating tree
  const isInModal = useFloatingTree() !== null
  const { floating } = context.refs

  // Floating UI reads `current` when the menu opens
  const initialFocus = useMemo(
    () => ({
      get current() {
        return getInitialFocus(floating.current)
      }
    }),
    [floating]
  )

  // Also when the menu opens again while it is still closing
  useLayoutEffect(() => {
    if (isOpenedByKeyboard && isPresent) getInitialFocus(floating.current)?.focus()
  }, [floating, isOpenedByKeyboard, isPresent])

  return (
    <FloatingFocusManager
      context={context}
      disabled={!isInModal || !isPresent}
      initialFocus={initialFocus}
      getInsideElements={getLayersAboveModal}
    >
      {children}
    </FloatingFocusManager>
  )
}

export default MenuFocusManager
