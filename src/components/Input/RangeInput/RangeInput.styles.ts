import styled from 'styled-components'
import { slider, space } from '../../../styles'
import NumberInput from '../NumberInput/NumberInput'
import { SUFFIX_ROOM } from '../NumberInput/NumberInput.styles'

// Fits a 4-character value (e.g. -200) next to the stepper
const NUMBER_INPUT_WIDTH = '4.5rem'

export const RangeInputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: ${space(2)};
`

export const RangeInputRow = styled.div`
  display: flex;
  flex-grow: 1;
  align-items: center;
  gap: ${space(2)};
`

export const RangeSlider = styled.input`
  ${slider}
`

// Grows by the suffix's measured width so a suffix never takes room from the value
export const RangeNumberInput = styled(NumberInput)<{ $hasSuffix: boolean }>`
  flex-grow: 0;
  flex-shrink: 0;
  width: ${({ $hasSuffix }) => ($hasSuffix ? `calc(${NUMBER_INPUT_WIDTH} + ${SUFFIX_ROOM})` : NUMBER_INPUT_WIDTH)};
`
