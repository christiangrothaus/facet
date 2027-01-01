import styled, { css } from 'styled-components'
import { inputBase, space, theme, transition } from '../../../styles'

const STEPPER_WIDTH = space(4)
// Measured width of the suffix (set on the wrapper by NumberInput) plus a small gap before the value.
// Exported so wrappers that size the field (e.g. RangeInput) can add the same room.
export const SUFFIX_WIDTH_VAR = '--number-input-suffix-width'
export const SUFFIX_ROOM = `calc(var(${SUFFIX_WIDTH_VAR}, 0px) + ${space(1)})`

export const NumberInputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: ${space(2)};
`

export const NumberInputField = styled.div`
  position: relative;
`

export const StyledNumberInput = styled.input<{
  $hasStepper: boolean
  $hasSuffix: boolean
}>`
  ${inputBase}

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }

  ${({ $hasStepper }) =>
    $hasStepper &&
    css`
      padding-right: calc(${STEPPER_WIDTH} + ${space(2)});
    `}

  ${({ $hasStepper, $hasSuffix }) =>
    $hasSuffix &&
    css`
      padding-right: calc(${$hasStepper ? STEPPER_WIDTH : '0px'} + ${SUFFIX_ROOM} + ${space(2)});
      text-align: right;
    `}
`

// Unit shown after the value (e.g. %), kept clear of the stepper
export const Suffix = styled.span<{ $hasStepper: boolean }>`
  position: absolute;
  top: 50%;
  right: calc(${({ $hasStepper }) => ($hasStepper ? STEPPER_WIDTH : '0px')} + ${space(2)});
  translate: 0 -50%;
  color: ${theme.colors.textMuted};
  pointer-events: none;
  user-select: none;
`

// Up/down buttons stacked inside the right edge of the field, shown in place of the native spinners
export const Stepper = styled.div`
  position: absolute;
  top: 1px;
  right: 1px;
  bottom: 1px;
  display: flex;
  flex-direction: column;
  width: ${STEPPER_WIDTH};
  border-left: 1px solid ${theme.colors.border};
  opacity: 0.6;
  ${transition(150)}

  ${NumberInputField}:hover &,
  ${NumberInputField}:focus-within & {
    opacity: 1;
  }
`

export const StepperButton = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  color: ${theme.colors.neutral[60]};
  cursor: pointer;
  ${transition(100)}

  &:first-child {
    border-top-right-radius: calc(${theme.radii.md} - 1px);
  }

  &:last-child {
    border-bottom-right-radius: calc(${theme.radii.md} - 1px);
  }

  &:hover {
    background-color: ${theme.colors.controlHover};
    color: ${theme.colors.neutral[90]};
  }

  &:active {
    background-color: ${theme.colors.neutral[30]};
  }
`
