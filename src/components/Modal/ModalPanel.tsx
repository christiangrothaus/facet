import {
  FloatingFocusManager,
  FloatingNode,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useMergeRefs
} from '@floating-ui/react'
import { useIsPresent } from 'motion/react'
import { KeyboardEvent, MouseEvent, ReactNode, RefObject, useRef, useState } from 'react'
import { getLayersAboveModal } from '../../utils/modal-layers'
import { useModalContext } from './Modal'
import { ModalBackdrop, ModalDialog } from './Modal.styles'

// Handled by listeners on the document: Escape closes the innermost layer, Tab stays inside the dialog
const DOCUMENT_KEYS = ['Escape', 'Tab']

const getFocusedElement = () => {
  const { activeElement } = document
  return activeElement instanceof HTMLElement && activeElement !== document.body ? activeElement : null
}

type ModalPanelProps = {
  children?: ReactNode
  className?: string
  initialFocusRef?: RefObject<HTMLElement>
  returnFocusRef?: RefObject<HTMLElement>
}

/** The open modal. Render it inside `AnimatePresence` and a `FloatingTree` of its own. */
export const ModalPanel = ({ children, className, initialFocusRef, returnFocusRef }: ModalPanelProps) => {
  const { onClose, titleId } = useModalContext()
  const isPresent = useIsPresent()
  const nodeId = useFloatingNodeId()
  const dialogRef = useRef<HTMLDivElement>(null)

  // Read while rendering, before anything in the dialog takes the focus
  const [opener] = useState(getFocusedElement)
  // Floating UI reads `current` when the modal closes
  const returnTarget = {
    get current() {
      return returnFocusRef?.current ?? opener
    }
  }

  const { refs, context } = useFloating({
    nodeId,
    open: isPresent,
    onOpenChange: (isOpen) => {
      if (!isOpen) onClose?.()
    }
  })
  const setDialogRef = useMergeRefs([refs.setFloating, dialogRef])

  // The backdrop closes the modal on click
  useDismiss(context, { outsidePress: false })

  // React events bubble through portals, so without this the page behind reacts to keys pressed in the modal
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!DOCUMENT_KEYS.includes(event.key)) event.stopPropagation()
  }

  // Pressing the backdrop would take the focus out of a modal that then stays open
  const handleBackdropMouseDown = (event: MouseEvent) => event.preventDefault()

  return (
    <FloatingNode id={nodeId}>
      <ModalBackdrop
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        id="md"
        data-testid="modal-backdrop"
        onMouseDown={handleBackdropMouseDown}
        onClick={onClose}
      />
      <FloatingFocusManager
        context={context}
        // Gives the focus back as soon as the modal closes, not after its exit animation
        disabled={!isPresent}
        initialFocus={initialFocusRef ?? dialogRef}
        returnFocus={returnTarget}
        getInsideElements={getLayersAboveModal}
      >
        <ModalDialog
          ref={setDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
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
          className={className}
        >
          {children}
        </ModalDialog>
      </FloatingFocusManager>
    </FloatingNode>
  )
}
