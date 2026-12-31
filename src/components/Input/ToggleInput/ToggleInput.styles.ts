import { motion } from 'motion/react'
import styled from 'styled-components'
import { space, theme, transition, uncheckedSurface } from '../../../styles'

// In px because the thumb position is animated in px
export const TOGGLE_TRACK_WIDTH = 36
export const TOGGLE_THUMB_SIZE = 14
// Gap between the thumb and the track's inner edge (inside the 1px border)
export const TOGGLE_THUMB_INSET = 2
export const TOGGLE_TRANSITION_MS = 200

export const ToggleWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${space(2)};
  height: ${theme.sizes.control};
`

// Recessed track; the accent fill fades in on top of it when on
export const ToggleTrack = styled.button`
  position: relative;
  flex-shrink: 0;
  width: ${TOGGLE_TRACK_WIDTH}px;
  height: ${theme.sizes.controlSm};
  border-radius: ${theme.radii.full};
  cursor: pointer;
  ${uncheckedSurface}

  /* Under the fill, so the lighter outline can't shine through at its edge */
  &[aria-pressed='true'],
  &[aria-pressed='true']:hover:not(:disabled, [aria-disabled='true']) {
    border-color: ${theme.colors.accent[40]};
  }
`

export const ToggleFill = styled(motion.div)`
  position: absolute;
  inset: -1px;
  background-color: ${theme.colors.accent[40]};
  box-shadow: ${theme.shadows.pressed};
  border-radius: ${theme.radii.full};
`

export const ToggleThumb = styled(motion.div)<{ $isOn: boolean }>`
  position: absolute;
  top: 50%;
  width: ${TOGGLE_THUMB_SIZE}px;
  height: ${TOGGLE_THUMB_SIZE}px;
  background-color: ${({ $isOn }) => ($isOn ? theme.colors.onFill : theme.colors.neutral[60])};
  box-shadow: 0 1px 2px 0 ${theme.colors.shadow};
  border-radius: ${theme.radii.full};
  ${transition(TOGGLE_TRANSITION_MS, 'background-color')}
`
