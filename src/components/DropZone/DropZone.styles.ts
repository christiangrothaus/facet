import styled, { css } from 'styled-components'
import { alpha, space, theme, transition } from '../../styles'
import Button from '../Button'

/** Below this height the zone shows icon and text in a single row and hides the hint */
const COMPACT_HEIGHT = '4rem'

const DROP_ZONE_CONTAINER = 'drop-zone'

const CHECKERBOARD_SIZE = '16px'

export const DropZoneIcon = styled.span`
  display: flex;
  flex-shrink: 0;
  color: ${theme.colors.neutral[50]};
  ${transition()}

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`

export const DropZoneText = styled.span`
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
`

export const DropZoneHint = styled.span`
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
  color: ${theme.colors.textMuted};
`

export const DropZoneContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${space(1)};

  @container ${DROP_ZONE_CONTAINER} (max-height: ${COMPACT_HEIGHT}) {
    flex-direction: row;

    ${DropZoneHint} {
      display: none;
    }
  }
`

export const StyledDropZone = styled.div<{
  $isDraggingOver: boolean
  $disabled?: boolean
}>`
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 2.5rem;
  padding: ${space(1)};
  container: ${DROP_ZONE_CONTAINER} / size;
  text-align: center;
  background-color: ${theme.colors.well};
  border: 2px dashed ${theme.colors.border};
  border-radius: ${theme.radii.md};
  cursor: pointer;
  ${transition()}

  &:hover {
    border-color: ${theme.colors.accent[40]};
  }

  &:focus-visible {
    border-color: ${theme.colors.accent[40]};
    outline: none;
    box-shadow: ${theme.shadows.focusRing}, ${theme.shadows.focusGlow};
  }

  ${({ $isDraggingOver }) =>
    $isDraggingOver &&
    css`
      border-color: ${theme.colors.accent[40]};
      background-color: ${alpha(theme.colors.accent[40], 15)};

      ${DropZoneIcon} {
        color: ${theme.colors.accent[40]};
        scale: 1.15;
      }
    `}

  ${({ $disabled }) =>
    $disabled &&
    css`
      opacity: 0.5;
      cursor: not-allowed;

      &:hover {
        border-color: ${theme.colors.border};
      }
    `}
`

export const DropZonePreview = styled.img`
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  border-radius: ${theme.radii.sm};
  background-color: ${theme.colors.neutral[10]};
  background-image:
    linear-gradient(
      45deg,
      ${theme.colors.neutral[20]} 25%,
      transparent 25%,
      transparent 75%,
      ${theme.colors.neutral[20]} 75%
    ),
    linear-gradient(
      45deg,
      ${theme.colors.neutral[20]} 25%,
      transparent 25%,
      transparent 75%,
      ${theme.colors.neutral[20]} 75%
    );
  background-position:
    0 0,
    calc(${CHECKERBOARD_SIZE} / 2) calc(${CHECKERBOARD_SIZE} / 2);
  background-size: ${CHECKERBOARD_SIZE} ${CHECKERBOARD_SIZE};
`

export const DeleteFileButton = styled(Button)`
  position: absolute;
  top: ${space(1)};
  right: ${space(1)};
`
