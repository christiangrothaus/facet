import { forwardRef, ReactNode, Ref } from 'react'
import BaseButton, { BaseButtonProps } from './BaseButton'
import ButtonWithMenu from './ButtonWithMenu'

type WithMenuProps = {
  /** Items of a menu, usually MenuItems. Adds a joined chevron that opens it */
  menu: ReactNode
  /** Tooltip and accessible name of the chevron, required with `menu` */
  menuTitle: string
}

type WithoutMenuProps = {
  menu?: undefined
  menuTitle?: undefined
}

export type ButtonProps = BaseButtonProps & (WithMenuProps | WithoutMenuProps)

/** A button that turns square when it holds only an icon, and can have a menu of related actions next to it */
const Button = ({ menu, menuTitle, ...props }: ButtonProps, ref: Ref<HTMLButtonElement>) =>
  menu ? <ButtonWithMenu {...props} ref={ref} menu={menu} menuTitle={menuTitle} /> : <BaseButton {...props} ref={ref} />

export default forwardRef(Button)
