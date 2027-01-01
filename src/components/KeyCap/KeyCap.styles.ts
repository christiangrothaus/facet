import styled from 'styled-components'
import { keyCapShadow, space, theme } from '../../styles'

export const StyledKeyCap = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: ${space(1)} ${space(2)};
  border-radius: ${theme.radii.sm};
  background-color: ${theme.colors.controlRaised};
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 500;
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  ${keyCapShadow}
`
