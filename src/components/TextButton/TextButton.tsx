import { StyledTextButton } from './TextButton.styles'

type TextButtonProps = {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  style?: React.CSSProperties
}

export const TextButton = ({ children, onClick, className, style }: TextButtonProps) => {
  return (
    <StyledTextButton type="button" onClick={onClick} className={className} style={style}>
      {children}
    </StyledTextButton>
  )
}
