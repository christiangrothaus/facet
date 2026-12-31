import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  Placement,
  shift,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
  useRole
} from '@floating-ui/react'
import { AnimatePresence } from 'motion/react'
import { cloneElement, isValidElement, Ref, useState } from 'react'
import { TOOLTIP_OFFSET_PX, TOOLTIP_OPEN_DELAY_MS, TOOLTIP_VIEWPORT_PADDING_PX } from '../../constants/tooltip'
import { theme } from '../../styles'
import { TooltipBubble } from './Tooltip.styles'

type Props = {
  /** Nothing is rendered around the child when empty */
  content?: React.ReactNode
  /** Must forward its ref and spread the props it receives onto a DOM element */
  children: React.ReactElement<Record<string, unknown>>
  placement?: Placement
  disabled?: boolean
}

type TooltipFloatingProps = {
  floatingRef: (node: HTMLElement | null) => void
  style: React.CSSProperties
  floatingProps: Record<string, unknown>
  children: React.ReactNode
}

// Motion warns about refs on direct `AnimatePresence` children under React 18, so the ref is passed as a regular prop
const TooltipFloating = ({ floatingRef, style, floatingProps, children }: TooltipFloatingProps) => (
  <div ref={floatingRef} style={style} {...floatingProps}>
    <TooltipBubble
      initial={{
        opacity: 0,
        scale: 0.95
      }}
      animate={{
        opacity: 1,
        scale: 1
      }}
      exit={{
        opacity: 0,
        scale: 0.95
      }}
      transition={{ duration: 0.1 }}
    >
      {children}
    </TooltipBubble>
  </div>
)

const Tooltip = ({ content, children, placement = 'top', disabled }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const isEnabled = !disabled && content !== undefined && content !== null && content !== ''

  // In a modal, Escape closes the open tooltip first
  const nodeId = useFloatingNodeId()
  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isEnabled && isOpen,
    onOpenChange: setIsOpen,
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [offset(TOOLTIP_OFFSET_PX), flip(), shift({ padding: TOOLTIP_VIEWPORT_PADDING_PX })]
  })

  const hover = useHover(context, {
    enabled: isEnabled,
    move: false,
    delay: {
      open: TOOLTIP_OPEN_DELAY_MS,
      close: 0
    }
  })
  const focus = useFocus(context, { enabled: isEnabled })
  const dismiss = useDismiss(context, {
    enabled: isEnabled,
    referencePress: true
  })
  const role = useRole(context, { role: 'tooltip' })
  const { getReferenceProps, getFloatingProps } = useInteractions([hover, focus, dismiss, role])

  // React 18 exposes an element's ref on the element itself, not in its props
  const childRef = isValidElement(children) ? (children as React.ReactElement & { ref?: Ref<Element> }).ref : null
  const ref = useMergeRefs([refs.setReference, childRef])

  if (!isEnabled || !isValidElement(children)) {
    return children
  }

  return (
    <>
      {cloneElement(
        children,
        getReferenceProps({
          ...children.props,
          ref
        })
      )}
      <FloatingPortal>
        <AnimatePresence>
          {context.open && (
            <TooltipFloating
              floatingRef={refs.setFloating}
              style={{
                ...floatingStyles,
                zIndex: theme.zIndices.tooltip
              }}
              floatingProps={getFloatingProps()}
            >
              {content}
            </TooltipFloating>
          )}
        </AnimatePresence>
      </FloatingPortal>
    </>
  )
}

export default Tooltip
