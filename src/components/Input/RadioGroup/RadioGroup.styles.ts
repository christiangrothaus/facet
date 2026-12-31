import styled from 'styled-components'
import { space } from '../../../styles'
import { labelledGroup } from '../InputLabel/InputLabel.styles'

export const StyledRadioGroup = styled.div<{ $hasLabel: boolean }>`
  display: flex;
  flex-direction: row;
  gap: ${space(2)};
  ${({ $hasLabel }) => $hasLabel && labelledGroup}
`
