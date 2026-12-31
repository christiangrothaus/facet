import { ComponentProps } from 'react'
import Dropdown from '../Dropdown'
import { EllipsisIcon, EllipsisTrigger } from './EllipsisDropdown.styles'

type DropdownProps = ComponentProps<typeof Dropdown>

type Props = Pick<DropdownProps, 'title' | 'className' | 'placement'> & {
  /** The menu, or a function that gets its visibility and returns it */
  children: DropdownProps['children'][1]
}

/** An icon button with three dots that opens a menu of further actions */
const EllipsisDropdown = ({ children, title, className, placement }: Props) => {
  return (
    <EllipsisTrigger className={className} title={title} placement={placement}>
      <EllipsisIcon size={18} />
      {children}
    </EllipsisTrigger>
  )
}

export default EllipsisDropdown
