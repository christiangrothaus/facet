import styled from 'styled-components'
import { focusRing, theme, transition } from '../../styles'

export const StyledTextButton = styled.button`
  text-decoration-line: underline;
  text-underline-offset: 2px;
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  border-radius: ${theme.radii.sm};
  cursor: pointer;
  ${transition(150)}
  ${focusRing()}

  &:hover {
    color: ${theme.colors.accent[60]};
  }
`
