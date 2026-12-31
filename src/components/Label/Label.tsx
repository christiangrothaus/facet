import { StyledLabel } from './Label.styles'

type Props = {
  children?: React.ReactNode
  /** For controls that take their name from it with `aria-labelledby` */
  id?: string
  /** The control that a click on the label activates or focuses. Without it, the label is plain text */
  htmlFor?: string
  className?: string
  style?: React.CSSProperties
  ['data-testid']?: string
}

const Label = ({ children, id, htmlFor, className, style, 'data-testid': dataTestId }: Props) => {
  return (
    <StyledLabel
      as={htmlFor ? 'label' : 'span'}
      id={id}
      htmlFor={htmlFor}
      style={style}
      data-testid={dataTestId}
      className={className}
    >
      {children}
    </StyledLabel>
  )
}

export default Label
