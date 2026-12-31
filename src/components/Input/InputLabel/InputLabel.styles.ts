import styled, { css } from 'styled-components'
import { space } from '../../../styles'
import Label from '../../Label'

export const StyledInputLabel = styled.div`
  display: flex;
  align-items: center;
  gap: ${space(1)};
`

export const TooltipIcon = styled.span`
  & > svg {
    cursor: help;
  }
`

/** For a group that shows a `GroupLabel` on a line above its options */
export const labelledGroup = css`
  flex-wrap: wrap;
  justify-content: flex-start;
  row-gap: ${space(2)};
`

export const GroupLabel = styled(Label)`
  width: 100%;
`
