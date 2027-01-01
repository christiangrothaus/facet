import styled from 'styled-components'
import { alpha, space, theme } from '../../styles'

export const StyledCard = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: ${space(2)};
  min-width: 0;
  padding: ${space(4)};
  background-color: ${theme.colors.surface};
  border: 1px solid ${theme.colors.borderSubtle};
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.surface};
`

export const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${space(2)};
`

export const CardIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid ${alpha(theme.colors.accent[40], 35)};
  border-radius: ${theme.radii.md};
  background-color: ${alpha(theme.colors.accent[40], 12)};
  color: ${theme.colors.accent[40]};
`

export const CardLabel = styled.span`
  color: ${theme.colors.textMuted};
  font-family: ${theme.fonts.mono};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
  font-weight: 600;
`

export const CardTitle = styled.h3`
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 600;
`

export const CardText = styled.p`
  color: ${theme.colors.neutral[60]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
`
