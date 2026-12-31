import { StyledBadge } from './Badge.styles'

type Props = {
  text: string
  className?: string
}

const Badge = ({ text, className }: Props) => {
  return <StyledBadge className={className}>{text}</StyledBadge>
}

export default Badge
