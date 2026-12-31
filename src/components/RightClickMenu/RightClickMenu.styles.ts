import { motion } from 'motion/react'
import styled from 'styled-components'
import { alpha, space, theme } from '../../styles'

export const StyledRightClickMenu = styled(motion.div)`
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: ${space(0.5)};
  padding: ${space(1)};
  background-color: ${alpha(theme.colors.neutral[0], 70)};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  backdrop-filter: blur(8px);
  z-index: ${theme.zIndices.rightClickMenu};
`
