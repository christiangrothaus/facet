import { CheckIcon } from 'lucide-react'
import { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'
import type { PopupRole } from '../Dropdown/popup-focus'
import useDropdown from '../../hooks/use-dropdown'
import { MenuItemCheck, MenuItemLabel, StyledMenuItem } from './MenuItem.styles'

type Props = {
  children: ReactNode
  icon?: ReactNode
  /** Shows a check mark slot at the end; true shows the mark. Leave undefined for plain actions. */
  checked?: boolean
  danger?: boolean
  /** Closes the surrounding dropdown after the click. Turn off for toggles that stay open. */
  closeOnClick?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>

/** A row that isn't in a menu or listbox stays a plain button */
const getDefaultRole = (popupRole: PopupRole | undefined, isCheckable: boolean) => {
  if (popupRole === 'listbox') return 'option'
  if (popupRole !== 'menu') return undefined

  return isCheckable ? 'menuitemradio' : 'menuitem'
}

/** A row in a dropdown or context menu */
const MenuItem = ({ children, icon, checked, danger = false, closeOnClick = true, onClick, ...props }: Props) => {
  const { setIsVisible, popupRole } = useDropdown()
  const isCheckable = checked !== undefined
  const role = props.role ?? getDefaultRole(popupRole, isCheckable)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (closeOnClick) {
      setIsVisible(false)
    }

    onClick?.(event)
  }

  return (
    <StyledMenuItem
      type="button"
      $danger={danger}
      $isChecked={checked === true}
      aria-checked={isCheckable && role?.startsWith('menuitem') ? checked : undefined}
      aria-selected={role === 'option' ? checked === true : undefined}
      onClick={handleClick}
      {...props}
      role={role}
    >
      {icon}
      <MenuItemLabel>{children}</MenuItemLabel>
      {isCheckable && (
        <MenuItemCheck $isChecked={checked}>
          <CheckIcon size={16} />
        </MenuItemCheck>
      )}
    </StyledMenuItem>
  )
}

export default MenuItem
