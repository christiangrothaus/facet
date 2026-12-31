import { ReactNode } from 'react'
import { CardHeader, CardIcon, CardLabel, CardText, CardTitle, StyledCard } from './Card.styles'

type CardProps = {
  title: string
  icon: ReactNode
  /** Small text in the corner. Hidden from screen readers, so only for what the markup says too, e.g. a list position */
  label?: string
  /** Use `li` inside a list */
  as?: 'div' | 'li'
  children?: ReactNode
  className?: string
}

/** An icon, a title and a short text in a frame. Cards in a flex row share its width equally */
const Card = ({ title, icon, label, as = 'div', children, className }: CardProps) => {
  return (
    <StyledCard as={as} className={className}>
      <CardHeader>
        <CardIcon>{icon}</CardIcon>
        {label && <CardLabel aria-hidden="true">{label}</CardLabel>}
      </CardHeader>
      <CardTitle>{title}</CardTitle>
      <CardText>{children}</CardText>
    </StyledCard>
  )
}

export default Card
