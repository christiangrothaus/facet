import styled from 'styled-components'
import { alpha, space } from '../../styles'
import BaseButton from './BaseButton'

export const ButtonGroup = styled.div`
  display: inline-flex;
  flex-shrink: 0;

  /* The focused segment draws its ring over its neighbor */
  & > button:focus-visible {
    position: relative;
    z-index: 1;
  }
`

export const MainButton = styled(BaseButton)`
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
`

export const MenuButton = styled(BaseButton)`
  width: auto;
  padding-inline: ${space(1.5)};
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-left-color: ${alpha('currentColor', 25)};
`
