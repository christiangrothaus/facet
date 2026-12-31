import type { FC } from 'react'
import { StyledDivider } from './Divider.styles'

type DividerProps = {
  className?: string
} & React.HTMLAttributes<HTMLDivElement>

const Divider: FC<DividerProps> = (props) => {
  return <StyledDivider {...props} />
}

export default Divider
