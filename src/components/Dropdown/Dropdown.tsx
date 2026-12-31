import {
  autoUpdate,
  flip,
  FloatingNode,
  offset,
  Placement,
  shift,
  useDismiss,
  useFloating,
  useFloatingNodeId
} from '@floating-ui/react'
import { AnimatePresence } from 'motion/react'
import {
  createContext,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
  Ref,
  useCallback,
  useEffect,
  useState
} from 'react'
import ReactDOM from 'react-dom'
import Variants from '../../types/variants'
import { theme } from '../../styles'
import BaseButton from '../Button/BaseButton'
import DropdownMotion from '../DropdownMotion'
import Tooltip from '../Tooltip'
import { DropdownContent, DropdownPopover } from './Dropdown.styles'
import MenuFocusManager from './MenuFocusManager'
import { getInitialFocus, handlePopupKeyDown, PopupRole } from './popup-focus'

/** Keys that move the focus from the trigger into the popup, opening it first if needed */
const ENTER_POPUP_KEYS = ['ArrowDown', 'ArrowUp']

type FunctionRendererProps = {
  isVisible: boolean
  setIsVisible: (isVisible: boolean) => void
}

type FunctionRenderer = (props: FunctionRendererProps) => React.ReactNode

export type DropdownTriggerProps = {
  ref: Ref<HTMLButtonElement>
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
  isOpen: boolean
  /** The first child, the content of the default trigger */
  content: ReactNode
}

type Props = {
  children: [ReactNode, FunctionRenderer | ReactNode]
  className?: string
  title?: string
  variant?: Variants
  /** Always opens on this side. Without it, the dropdown opens on `preferredPlacement` and flips when there's no room */
  placement?: Placement
  preferredPlacement?: Placement
  /** Makes the menu at least as wide as the trigger (select-style dropdowns) */
  matchTriggerWidth?: boolean
  /** What the popup is to assistive tech, and how the keyboard moves in it. Use `dialog` when it holds other controls */
  popupRole?: PopupRole
  /** Id of the element that names the popup, by default it is named after `title` */
  popupLabelledBy?: string
  /** Replaces the default Button trigger. Spread the props onto a button with the `aria-haspopup` of `popupRole`. */
  renderTrigger?: (props: DropdownTriggerProps) => ReactElement
  'data-testid'?: string
}

type DropdownContextProps = FunctionRendererProps & {
  /** Unset outside of a dropdown */
  popupRole?: PopupRole
}

export const DropdownContext = createContext<DropdownContextProps>({
  isVisible: false,
  setIsVisible: () => {}
})

const Dropdown = ({
  children,
  className,
  title,
  variant,
  placement: fixedPlacement,
  preferredPlacement = 'bottom',
  matchTriggerWidth = false,
  popupRole = 'menu',
  popupLabelledBy,
  renderTrigger,
  'data-testid': testId
}: Props) => {
  const [isDropdownVisible, setIsDropdownVisible] = useState(false)
  const [isOpenedByKeyboard, setIsOpenedByKeyboard] = useState(false)
  // In a modal, Escape closes the open menu first
  const nodeId = useFloatingNodeId()

  const changeVisibility = (isVisible: boolean) => {
    // The focused menu item disappears with the menu, so the trigger takes the focus
    if (!isVisible && elements.floating?.contains(document.activeElement)) {
      ;(elements.reference as HTMLElement | null)?.focus({ preventScroll: true })
    }

    setIsDropdownVisible(isVisible)
  }

  const { refs, floatingStyles, elements, placement, context } = useFloating({
    nodeId,
    open: isDropdownVisible,
    onOpenChange: changeVisibility,
    placement: fixedPlacement ?? preferredPlacement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(2),
      !fixedPlacement &&
        flip({
          fallbackPlacements: ['top', 'right', 'left'],
          fallbackStrategy: 'bestFit'
        }),
      shift({ padding: 8 })
    ]
  })
  // Clicks outside are handled below
  useDismiss(context, { outsidePress: false })
  const popperElement = document.querySelector('#popper') ?? document.body

  const handleClickOutside = useCallback(
    (event: PointerEvent) => {
      if (
        (elements.reference && (elements.reference as HTMLElement).contains(event.target as Node)) ||
        (elements.floating && elements.floating.contains(event.target as Node))
      ) {
        return
      }

      setIsDropdownVisible(false)
    },
    [elements.floating, elements.reference]
  )

  // Capture phase, so elements that stop the event from bubbling (e.g. the React Flow pane in the animation
  // editor, whose pan handling stops mousedown) still close the dropdown
  useEffect(() => {
    document.addEventListener('pointerdown', handleClickOutside, true)

    return () => document.removeEventListener('pointerdown', handleClickOutside, true)
  }, [handleClickOutside])

  const handleDropdownClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    // A click by the keyboard or assistive tech has no `detail`
    setIsOpenedByKeyboard(event.detail === 0)
    setIsDropdownVisible(!isDropdownVisible)
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    // Enter that is still held from choosing an item must not open the popup again
    if (event.key === 'Enter' && event.repeat) {
      event.preventDefault()
      return
    }

    const isTabIntoDialog =
      event.key === 'Tab' && !event.shiftKey && !event.defaultPrevented && isDropdownVisible && popupRole === 'dialog'

    if (ENTER_POPUP_KEYS.includes(event.key) || isTabIntoDialog) {
      event.preventDefault()
      event.stopPropagation()

      if (isDropdownVisible) {
        getInitialFocus(refs.floating.current)?.focus()
      } else {
        setIsOpenedByKeyboard(true)
        setIsDropdownVisible(true)
      }
      return
    }

    if (event.key === 'Tab') setIsDropdownVisible(false)
  }

  const functionRendererProps = {
    isVisible: isDropdownVisible,
    setIsVisible: changeVisibility
  }

  const triggerWidth = matchTriggerWidth ? (elements.reference as HTMLElement | null)?.offsetWidth : undefined

  return (
    <>
      <Tooltip content={title} disabled={isDropdownVisible}>
        {renderTrigger ? (
          renderTrigger({
            ref: refs.setReference,
            onClick: handleDropdownClick,
            onKeyDown: handleTriggerKeyDown,
            isOpen: isDropdownVisible,
            content: children[0]
          })
        ) : (
          <BaseButton
            type="button"
            aria-label={title}
            aria-expanded={isDropdownVisible}
            aria-haspopup={popupRole}
            onClick={handleDropdownClick}
            onKeyDown={handleTriggerKeyDown}
            ref={refs.setReference}
            className={className}
            variant={variant}
            data-testid={testId}
          >
            {children[0]}
          </BaseButton>
        )}
      </Tooltip>
      {ReactDOM.createPortal(
        <AnimatePresence>
          {isDropdownVisible && (
            <MenuFocusManager context={context} isOpenedByKeyboard={isOpenedByKeyboard}>
              <DropdownMotion
                floatingRef={refs.setFloating}
                style={{
                  ...floatingStyles,
                  zIndex: theme.zIndices.dropdown,
                  minWidth: triggerWidth
                }}
                placement={placement}
              >
                <DropdownPopover>
                  <DropdownContent
                    role={popupRole}
                    aria-label={popupLabelledBy ? undefined : title}
                    aria-labelledby={popupLabelledBy}
                    onKeyDown={(event) => handlePopupKeyDown(event, popupRole, () => changeVisibility(false))}
                  >
                    <FloatingNode id={nodeId}>
                      <DropdownContext.Provider
                        value={{
                          ...functionRendererProps,
                          popupRole
                        }}
                      >
                        {typeof children[1] === 'function' ? children[1](functionRendererProps) : children[1]}
                      </DropdownContext.Provider>
                    </FloatingNode>
                  </DropdownContent>
                </DropdownPopover>
              </DropdownMotion>
            </MenuFocusManager>
          )}
        </AnimatePresence>,
        popperElement
      )}
    </>
  )
}

export default Dropdown
