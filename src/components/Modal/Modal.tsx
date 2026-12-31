import { FloatingTree } from '@floating-ui/react'
import { AnimatePresence } from 'motion/react'
import { createContext, RefObject, useContext, useId } from 'react'
import ReactDOM from 'react-dom'
import { ModalContent } from './ModalContent'
import { ModalFooter } from './ModalFooter'
import { ModalHeader } from './ModalHeader'
import { ModalPanel } from './ModalPanel'

type ModalProps = {
  onClose?: () => void
  isOpen: boolean
  children?: React.ReactNode
  className?: string
  /** Gets the focus when the modal opens, the dialog itself by default. Never use a button that deletes something */
  initialFocusRef?: RefObject<HTMLElement>
  /** Gets the focus when the modal closes, by default (and while empty) what had it before the modal opened */
  returnFocusRef?: RefObject<HTMLElement>
  /** The exit animation is over. Also called when the modal is suspended while `isOpen` */
  onExited?: () => void
}

type ModalContextProps = {
  isOpen: boolean
  onClose?: () => void
  /** Id of the header's title, which names the dialog */
  titleId?: string
}

export const ModalContext = createContext<ModalContextProps>({
  isOpen: false,
  onClose: undefined
})

/** Closes every modal below it while true, for a screen that covers the whole app. They reopen when it ends. */
export const ModalsSuspendedContext = createContext(false)

export const Modal = ({
  onClose,
  isOpen,
  children,
  className,
  initialFocusRef,
  returnFocusRef,
  onExited
}: ModalProps) => {
  const titleId = useId()
  const isSuspended = useContext(ModalsSuspendedContext)

  const element = (
    <ModalContext.Provider
      value={{
        isOpen,
        onClose,
        titleId
      }}
    >
      {/* Lets Escape close a tooltip or popover opened in the modal before the modal itself */}
      <FloatingTree>
        <ModalPanel className={className} initialFocusRef={initialFocusRef} returnFocusRef={returnFocusRef}>
          {children}
        </ModalPanel>
      </FloatingTree>
    </ModalContext.Provider>
  )

  return ReactDOM.createPortal(
    <AnimatePresence onExitComplete={onExited}>{isOpen && !isSuspended ? element : null}</AnimatePresence>,
    document.getElementById('root') ?? document.body
  )
}

export const useModalContext = () => {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModalContext must be used within a Modal')
  }
  return context
}

Modal.Content = ModalContent
Modal.Header = ModalHeader
Modal.Footer = ModalFooter
