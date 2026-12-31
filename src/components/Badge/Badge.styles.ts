import styled from 'styled-components'
import { space, theme } from '../../styles'

export const StyledBadge = styled.div`
  width: fit-content;
  padding: ${space(1)} ${space(2)};
  border-radius: ${theme.radii.sm};
  background-color: ${theme.colors.accent[40]};
  color: ${theme.colors.onAccent};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
  font-weight: 600;
`
