import { motion } from 'motion/react'
import styled from 'styled-components'
import { focusRing, space, theme } from '../../styles'

export const StyledRightClickMenu = styled(motion.div)`
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: ${space(0.5)};
  padding: ${space(1)};
  background-color: ${theme.colors.surfaceMenu};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.menu};
  ${focusRing(theme.shadows.menu)}
  backdrop-filter: blur(8px);
  z-index: ${theme.zIndices.rightClickMenu};
`
