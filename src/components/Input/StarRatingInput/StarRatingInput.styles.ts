import styled from 'styled-components'
import { focusRing, theme, transition } from '../../../styles'
import { labelledGroup } from '../InputLabel/InputLabel.styles'

export const STAR_RATING_ICON_SIZE = 28

export const StarRatingGroup = styled.div<{ $hasLabel: boolean }>`
  display: flex;
  justify-content: center;
  gap: 0;
  ${({ $hasLabel }) => $hasLabel && labelledGroup}
`

export const StarRatingStar = styled.button<{ $isFilled: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  border-radius: ${theme.radii.md};
  color: ${({ $isFilled }) => ($isFilled ? theme.colors.warning[40] : theme.colors.neutral[40])};
  cursor: pointer;
  ${transition(150)}
  ${focusRing()}

  svg {
    fill: ${({ $isFilled }) => ($isFilled ? 'currentColor' : 'transparent')};
    ${transition(150)}
  }

  &:active {
    translate: 0 1px;
  }
`
