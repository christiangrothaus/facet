import { ChevronDownIcon } from 'lucide-react'
import styled from 'styled-components'
import { inputBase, space, theme, transition } from '../../../styles'

// Exported from the package, for other inputs that look like `Input.Select`
export const SelectorWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: ${space(2)};
`

export const SelectorField = styled.div`
  position: relative;
  width: 100%;
`

export const SelectorButton = styled.button`
  ${inputBase}
  display: flex;
  flex-grow: 1;
  align-items: center;
  overflow: hidden;
  text-align: left;
  vertical-align: middle;
  padding-right: ${space(8)};
  cursor: pointer;

  &::selection,
  & *::selection {
    user-select: none;
  }
`

export const SelectorChevron = styled(ChevronDownIcon)<{ $isOpen: boolean }>`
  position: absolute;
  right: ${space(2)};
  top: 50%;
  translate: 0 -50%;
  rotate: ${({ $isOpen }) => ($isOpen ? '180deg' : '0deg')};
  color: ${theme.colors.neutral[50]};
  cursor: pointer;
  pointer-events: none;
  ${transition(300, 'all')}
`
