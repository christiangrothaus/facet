import { forwardRef, Ref } from 'react'
import Variants from '../../types/variants'
import Tooltip from '../Tooltip'
import { StyledButton } from './Button.styles'
import { isIconOnly } from './is-icon-only'

export type BaseButtonProps = {
  variant?: Variants
  /** Tooltip, and the accessible name when there is only an icon */
  title?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>

/** A single button without a menu, which Dropdown can use without an import cycle */
const BaseButton = (
  { children, variant = 'primary', type = 'button', title, 'aria-label': ariaLabel, ...props }: BaseButtonProps,
  ref: Ref<HTMLButtonElement>
) => {
  const iconOnly = isIconOnly(children)

  const button = (
    <StyledButton
      $variant={variant}
      $iconOnly={iconOnly}
      ref={ref}
      type={type}
      aria-label={ariaLabel ?? (iconOnly ? title : undefined)}
      {...props}
    >
      {children}
    </StyledButton>
  )

  return title ? <Tooltip content={title}>{button}</Tooltip> : button
}

export default forwardRef(BaseButton)
