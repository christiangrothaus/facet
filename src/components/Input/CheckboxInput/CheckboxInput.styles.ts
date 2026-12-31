import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { checkedSurface, controlDisabled, space, theme, transition, uncheckedSurface } from '../../../styles'

export const CheckboxInputWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: ${space(2)};
`

// Recessed box when unchecked, accent fill when checked
export const CheckboxBox = styled.button<{ $checked: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${theme.sizes.controlSm};
  height: ${theme.sizes.controlSm};
  border-radius: ${theme.radii.sm};
  cursor: pointer;
  ${transition(150)}
  ${uncheckedSurface}
  ${({ $checked }) =>
    $checked &&
    css`
      ${checkedSurface}
    `}
  ${controlDisabled}
`

export const CheckMark = styled(motion.span)`
  display: flex;
`
