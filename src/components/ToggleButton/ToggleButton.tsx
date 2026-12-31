import { forwardRef, Ref } from 'react'
import BaseButton, { BaseButtonProps } from '../Button/BaseButton'

export type ToggleButtonProps = Omit<BaseButtonProps, 'variant' | 'aria-pressed'> & {
  isPressed: boolean
}

/** A button that stays pressed while what it stands for is on or selected */
const ToggleButton = ({ isPressed, ...props }: ToggleButtonProps, ref: Ref<HTMLButtonElement>) => {
  return <BaseButton {...props} ref={ref} variant={isPressed ? 'primary' : 'secondary'} aria-pressed={isPressed} />
}

export default forwardRef(ToggleButton)
