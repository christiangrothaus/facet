import { motion } from 'motion/react'
import styled from 'styled-components'
import { space, theme } from '../../styles'

export const TooltipBubble = styled(motion.div)`
  max-width: 16rem;
  padding: ${space(1)} ${space(2)};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
  overflow-wrap: anywhere;
  background-color: ${theme.colors.surfaceRaised};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  box-shadow: 0 10px 25px -8px ${theme.colors.shadow};
  pointer-events: none;
  user-select: none;
`
