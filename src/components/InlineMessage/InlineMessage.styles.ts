import styled, { css } from 'styled-components'
import { space, theme } from '../../styles'

export type InlineMessageTone = 'danger' | 'warning'

// Spans, so the message can also go inside a paragraph
export const StyledInlineMessage = styled.span<{
  $tone: InlineMessageTone
  $singleLine: boolean
}>`
  display: flex;
  align-items: flex-start;
  gap: ${space(1)};
  min-width: 0;
  color: ${({ $tone }) => theme.colors[$tone][60]};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};

  /* One line tall, so the icon is centered on the first line of text */
  & > svg {
    flex-shrink: 0;
    height: 1lh;
  }

  ${({ $singleLine }) =>
    $singleLine &&
    css`
      white-space: nowrap;
    `}
`

export const InlineMessageText = styled.span`
  min-width: 0;
  overflow: hidden;
  overflow-wrap: anywhere;
  text-overflow: ellipsis;
`
