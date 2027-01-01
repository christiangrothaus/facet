import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { absoluteCenter, absoluteFill, SCROLLBAR_SIZE, space, theme } from '../../styles'

export const ModalBackdrop = styled(motion.div)`
  ${absoluteFill}
  background-color: ${theme.colors.backdrop};
  z-index: ${theme.zIndices.modal};
`

export const ModalDialog = styled(motion.div)`
  ${absoluteCenter}
  display: flex;
  flex-direction: column;
  overflow: hidden;
  width: 37.5rem;
  max-height: 80%;
  background-color: ${theme.colors.surfaceDialog};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.lg};
  box-shadow: ${theme.shadows.dialog};
  z-index: ${theme.zIndices.modal};

  /* It only takes the focus as a starting point for Tab, so it shows no ring */
  &:focus-visible {
    box-shadow: ${theme.shadows.dialog};
  }
`

export const ModalContentWrapper = styled(motion.div)<{ $animateHeight?: boolean }>`
  padding: ${space(4)};
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  overflow-wrap: break-word;

  /* The content's height is measured to animate it, so the scrollbar appearing mustn't narrow it and change
     that height again: the gutter is always reserved and taken out of the end padding */
  ${({ $animateHeight }) =>
    $animateHeight &&
    css`
      padding-inline-end: calc(${space(4)} - ${SCROLLBAR_SIZE});
      scrollbar-gutter: stable;
    `}
`

export const ModalHeaderWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  padding: ${space(4)};
  border-bottom: 1px solid ${theme.colors.border};
  font-weight: 700;
`

export const ModalFooterWrapper = styled.div`
  padding: ${space(4)};
  border-top: 1px solid ${theme.colors.border};
`
