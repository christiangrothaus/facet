import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { space, theme } from '../../styles'

export const TAB_LINKS_CONTAINER = 'tab-links'

// Room per tab, estimated for the layer tabs; shorter rows are treated as if they had this many tabs
const MIN_TAB_COUNT = 6
const COMPACT_TAB_WIDTH = 6
const ICONLESS_TAB_WIDTH = 5.5

/**
 * Below these widths the default tab row first tightens its padding, then drops the icons and keeps the
 * labels. If even that doesn't fit, the row wraps.
 */
export const getCompactBelow = (tabCount: number) => `${Math.max(tabCount, MIN_TAB_COUNT) * COMPACT_TAB_WIDTH}rem`
export const getIconlessBelow = (tabCount: number) => `${Math.max(tabCount, MIN_TAB_COUNT) * ICONLESS_TAB_WIDTH}rem`

// A container can't query its own width, so the row sits in a wrapper that its tabs can query
export const TabLinksContainer = styled.div`
  container: ${TAB_LINKS_CONTAINER} / inline-size;
  width: 100%;
`

// Recessed track, like the inputs, that the selected tab sits raised inside
export const StyledTabLinks = styled(motion.div)`
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: ${space(1)};
  width: 100%;
  padding: ${space(1)};
  background-color: ${theme.colors.track};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.well};
`

// Raised fill behind the selected tab: primary button colors for the main variant, secondary otherwise.
// Its offset and size are set from the selected tab.
export const TabIndicator = styled(motion.div)<{ $isMainVariant: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  border: 1px solid transparent;
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.raised};

  ${({ $isMainVariant }) =>
    $isMainVariant
      ? css`
          background-color: ${theme.colors.accent[40]};
        `
      : css`
          background-color: ${theme.colors.controlRaised};
          border-color: ${theme.colors.border};
        `}
`
