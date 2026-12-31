import { TriangleAlertIcon } from 'lucide-react'
import { InlineMessageText, InlineMessageTone, StyledInlineMessage } from './InlineMessage.styles'

type InlineMessageProps = {
  tone?: InlineMessageTone
  /** Cuts the text off with an ellipsis; the full text shows on hover */
  singleLine?: boolean
  children: string
  className?: string
  'data-testid'?: string
}

/** A line of text with an alert icon, for what is wrong with the field or row it belongs to */
export const InlineMessage = ({
  tone = 'danger',
  singleLine = false,
  children,
  className,
  'data-testid': dataTestId
}: InlineMessageProps) => {
  return (
    <StyledInlineMessage
      $tone={tone}
      $singleLine={singleLine}
      title={singleLine ? children : undefined}
      className={className}
      data-testid={dataTestId}
    >
      <TriangleAlertIcon size={14} aria-hidden="true" />
      <InlineMessageText>{children}</InlineMessageText>
    </StyledInlineMessage>
  )
}
