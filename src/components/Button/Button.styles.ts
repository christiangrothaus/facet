import styled, { css } from 'styled-components'
import Variants from '../../types/variants'
import { buttonBase, focusRing, squareControl, theme } from '../../styles'

const hover = (styles: ReturnType<typeof css>) => css`
  &:hover:not(:disabled, [aria-disabled='true']) {
    ${styles}
  }
`

// Flat variants have no raised edge or drop shadow, and don't press down
const flat = css`
  box-shadow: none;
  ${focusRing()}

  &:active:not(:disabled, [aria-disabled='true']) {
    box-shadow: none;
  }
`

const variantStyles: Record<Variants, ReturnType<typeof css>> = {
  primary: css`
    background-color: ${theme.colors.accent[40]};
    color: ${theme.colors.onAccent};
    ${hover(css`
      background-color: ${theme.colors.accent[30]};
    `)}
  `,
  danger: css`
    background-color: ${theme.colors.danger[40]};
    color: ${theme.colors.onDanger};
    ${hover(css`
      background-color: ${theme.colors.danger[30]};
    `)}
  `,
  secondary: css`
    background-color: ${theme.colors.controlRaised};
    border-color: ${theme.colors.border};
    ${hover(css`
      background-color: ${theme.colors.controlRaisedHover};
    `)}
  `,
  ghost: css`
    background-color: transparent;
    ${flat}
    ${hover(css`
      background-color: ${theme.colors.controlHover};
    `)}
  `,
  outline: css`
    background-color: transparent;
    border-color: ${theme.colors.border};
    ${flat}
    ${hover(css`
      background-color: ${theme.colors.neutral[10]};
      border-color: ${theme.colors.neutral[40]};
    `)}
  `
}

export const BUTTON_GAP = 1

export const StyledButton = styled.button<{
  $variant: Variants
  $iconOnly: boolean
}>`
  ${buttonBase}
  color: ${theme.colors.neutral[80]};

  ${({ $variant }) => variantStyles[$variant]}

  ${({ $iconOnly }) => $iconOnly && squareControl}
`
