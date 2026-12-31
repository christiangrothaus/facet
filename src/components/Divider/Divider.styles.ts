import styled from 'styled-components'
import { alpha, theme } from '../../styles'

export const StyledDivider = styled.div`
  min-height: 1px;
  max-height: 1px;
  background-color: ${alpha(theme.colors.neutral[90], 10)};
`
