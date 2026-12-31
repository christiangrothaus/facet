import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { checkedSurface, space, theme, transition, uncheckedSurface } from '../../../styles'

export const StyledRadioInput = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: ${space(2)};
`

// Recessed circle when unchecked, accent fill with a dot when checked
export const RadioCircle = styled.button<{ $checked: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${theme.sizes.controlSm};
  height: ${theme.sizes.controlSm};
  border-radius: ${theme.radii.full};
  cursor: pointer;
  ${transition(150)}
  ${uncheckedSurface}
  ${({ $checked }) =>
    $checked &&
    css`
      ${checkedSurface}
    `}
`

export const RadioDot = styled(motion.span)`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${theme.radii.full};
  background-color: currentColor;
`
