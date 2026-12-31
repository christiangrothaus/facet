import { ChevronDownIcon } from 'lucide-react'
import { forwardRef, ReactNode, Ref } from 'react'
import Dropdown from '../Dropdown'
import { BaseButtonProps } from './BaseButton'
import { ButtonGroup, MainButton, MenuButton } from './ButtonWithMenu.styles'

type ButtonWithMenuProps = BaseButtonProps & {
  menu: ReactNode
  menuTitle?: string
}

/** The main button joined to a chevron that opens the menu */
const ButtonWithMenu = (
  { menu, menuTitle, className, variant, disabled, ...props }: ButtonWithMenuProps,
  ref: Ref<HTMLButtonElement>
) => (
  <ButtonGroup className={className}>
    <MainButton {...props} ref={ref} variant={variant} disabled={disabled} />
    <Dropdown
      // Closes the menu when the button gets disabled
      key={String(Boolean(disabled))}
      title={menuTitle}
      placement="bottom-end"
      renderTrigger={({ ref: triggerRef, onClick, onKeyDown, isOpen }) => (
        <MenuButton
          ref={triggerRef}
          variant={variant}
          disabled={disabled}
          aria-label={menuTitle}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={onClick}
          onKeyDown={onKeyDown}
        >
          <ChevronDownIcon size={16} />
        </MenuButton>
      )}
    >
      {null}
      {menu}
    </Dropdown>
  </ButtonGroup>
)

export default forwardRef(ButtonWithMenu)
