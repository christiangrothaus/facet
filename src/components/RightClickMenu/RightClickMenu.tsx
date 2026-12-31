import { useDismiss, useFloating, useFloatingNodeId } from '@floating-ui/react'
import { useEffect, useState } from 'react'
import ReactDOM from 'react-dom'
import MenuFocusManager from '../Dropdown/MenuFocusManager'
import { StyledRightClickMenu } from './RightClickMenu.styles'

type RightClickMenuProps = {
  /** Usually `MenuItem`s */
  children?: React.ReactNode
  /** The element whose context menu it replaces */
  element: HTMLElement | null
}

export const RightClickMenu = ({ element, children }: RightClickMenuProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({
    x: 0,
    y: 0
  })

  // In a modal, Escape closes the open menu first
  const nodeId = useFloatingNodeId()
  const { refs, context } = useFloating({
    nodeId,
    open: isMenuOpen,
    onOpenChange: setIsMenuOpen,
    // Gets the focus back when the menu closes; the menu opens at the pointer, so it isn't used for positioning
    elements: { reference: element }
  })

  // Clicks outside are handled below
  useDismiss(context, { outsidePress: false })

  const handleMenuClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    if (target.closest('button')) {
      setIsMenuOpen(false)
    }
  }

  useEffect(() => {
    const abortController = new AbortController()
    if (element) {
      element.addEventListener(
        'contextmenu',
        (e) => {
          e.preventDefault()
          setMenuPosition({
            x: e.clientX,
            y: e.clientY
          })
          setIsMenuOpen(true)
        },
        {
          signal: abortController.signal
        }
      )
      // Capture phase, like Dropdown, so elements that stop the event from bubbling still close the menu
      document.addEventListener(
        'pointerdown',
        (e) => {
          if (refs.floating.current?.contains(e.target as Node)) {
            return
          }

          setIsMenuOpen(false)
        },
        {
          capture: true,
          signal: abortController.signal
        }
      )
    }

    return () => {
      abortController.abort()
    }
  }, [element, refs])

  if (isMenuOpen) {
    return ReactDOM.createPortal(
      <MenuFocusManager context={context}>
        <StyledRightClickMenu
          ref={refs.setFloating}
          onClick={handleMenuClick}
          initial={{
            opacity: 0,
            height: 0
          }}
          animate={{
            opacity: 1,
            height: 'auto'
          }}
          style={{
            left: menuPosition.x,
            top: menuPosition.y
          }}
          transition={{
            duration: 0.2
          }}
        >
          {children}
        </StyledRightClickMenu>
      </MenuFocusManager>,
      document.getElementById('root') ?? document.body
    )
  }

  return null
}
