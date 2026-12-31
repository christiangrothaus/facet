import styled, { css } from 'styled-components'
import { controlBase, focusRing, space, theme } from '../../styles'
import { getCompactBelow, getIconlessBelow, TAB_LINKS_CONTAINER } from './TabLinks.styles'

export const TabLinkWrapper = styled.div`
  flex-grow: 1;
`

export const TabLinkButton = styled.button<{
  $isMainVariant: boolean
  $isSelected: boolean
  $tabCount: number
}>`
  ${controlBase}
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${space(1)};
  width: 100%;
  padding: 0 ${space(3)};
  border-radius: ${theme.radii.md};
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  ${focusRing()}

  ${({ $isMainVariant, $isSelected }) =>
    $isSelected
      ? css`
          color: ${$isMainVariant ? theme.colors.onAccent : theme.colors.neutral[90]};
        `
      : css`
          color: ${theme.colors.neutral[50]};

          &:hover {
            color: ${theme.colors.neutral[80]};
          }
        `}

  @container ${TAB_LINKS_CONTAINER} (max-width: ${({ $tabCount }) => getCompactBelow($tabCount)}) {
    padding: 0 ${space(2)};
  }

  @container ${TAB_LINKS_CONTAINER} (max-width: ${({ $tabCount }) => getIconlessBelow($tabCount)}) {
    & > svg {
      display: none;
    }
  }
`
