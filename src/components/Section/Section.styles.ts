import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { ghostControl, media, space, theme } from '../../styles'

export const StyledSection = styled.section`
  background-color: ${theme.colors.surface};
  border: 1px solid ${theme.colors.borderSubtle};
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.surface};
`

export const SectionHeader = styled.header<{ $isCollapsed: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${space(2)};
  min-height: 2.75rem;
  padding: ${space(1.5)} ${space(4)};
  border-bottom: 1px solid ${({ $isCollapsed }) => ($isCollapsed ? 'transparent' : theme.colors.borderSubtle)};
`

export const SectionTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: ${space(2)};
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 600;

  & svg {
    flex-shrink: 0;
    color: ${theme.colors.accent[40]};
  }
`

// The whole title toggles a collapsible section
export const SectionTitleButton = styled.button`
  ${ghostControl}
  gap: ${space(2)};
  margin-left: -${space(2)};
  padding: ${space(1)} ${space(2)};
  color: inherit;
  font: inherit;
`

export const CollapseChevron = styled(motion.span)`
  display: flex;

  && svg {
    color: ${theme.colors.neutral[50]};
  }
`

export const StyledSectionRows = styled.div`
  display: flex;
  flex-direction: column;

  & > * + * {
    border-top: 1px solid ${theme.colors.borderSubtle};
  }
`

export const StyledSectionBody = styled.div<{ $isScrollable?: boolean }>`
  position: relative;
  padding: ${space(4)};

  /* Opt-in, because it clips the focus rings of controls at its edges */
  ${({ $isScrollable }) =>
    $isScrollable &&
    css`
      overflow: auto;
    `}
`

export const StyledSectionRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${space(6)};
  min-height: 3.5rem;
  padding: ${space(3)} ${space(4)};

  ${media.notWindow} {
    flex-direction: column;
    align-items: stretch;
    gap: ${space(3)};
  }
`

export const SectionRowText = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(0.5)};
  min-width: 0;
`

export const StyledSectionRowTitle = styled.span<{ htmlFor?: string }>`
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 500;
`

export const SectionRowDescription = styled.p`
  max-width: 40rem;
  color: ${theme.colors.neutral[60]};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
`

export const SectionRowControl = styled.div<{ $width?: string }>`
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  align-items: center;
  gap: ${space(2)};
  ${({ $width }) => $width && `width: ${$width};`}

  ${media.notWindow} {
    justify-content: flex-start;
    width: auto;
  }
`
