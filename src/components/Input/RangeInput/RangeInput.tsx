import { debounce } from 'lodash'
import { useMemo, useRef, useState } from 'react'
import { roundToPrecision } from '../../../utils/number'
import useControlLabel, { ControlLabelContext } from '../../../hooks/use-control-label'
import useWaitingInput from '../../../hooks/use-waiting-input'
import useWheelStep from '../../../hooks/use-wheel-step'
import Label from '../../Label'
import { NumericInputProps } from '../Input.types'
import { RangeInputRow, RangeInputWrapper, RangeNumberInput, RangeSlider } from './RangeInput.styles'

const SLIDER_DEBOUNCE_MS = 10

export type RangeInputProps = NumericInputProps & {
  /** The left end of the slider */
  min: number
  /** The right end of the slider */
  max: number
}

const RangeInput = ({
  onChange,
  className,
  value = 0,
  precision = 0,
  step = 1,
  suffix,
  label,
  'aria-label': ariaLabel,
  ...props
}: RangeInputProps) => {
  const { controlId, labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const percentage = useMemo(() => ((value - props.min) / (props.max - props.min)) * 100, [value, props.min, props.max])
  const sliderRef = useRef<HTMLInputElement>(null)
  // Calls the `onChange` from when the slider moved, which may belong to another field than the latest one
  const [applySoon] = useState(() =>
    debounce((apply: RangeInputProps['onChange'], newValue: number) => apply(newValue), SLIDER_DEBOUNCE_MS, {
      maxWait: SLIDER_DEBOUNCE_MS
    })
  )

  useWaitingInput(() => applySoon.flush())

  const inputStyles = useMemo(
    () => ({
      background: `linear-gradient(to right, var(--accent-40) ${percentage}%, currentColor ${percentage}%)`
    }),
    [percentage]
  )

  const toValidValue = (newValue: number) => {
    if (typeof props.min === 'number' && newValue < props.min) {
      newValue = props.min
    }

    if (typeof props.max === 'number' && newValue > props.max) {
      newValue = props.max
    }

    if (precision > 0) {
      newValue = roundToPrecision(newValue, precision)
    }

    return newValue
  }

  /** Replaces a slider value that is still waiting, which would otherwise overwrite this one */
  const applyNow = (newValue: number) => {
    applySoon.cancel()
    onChange(toValidValue(newValue))
  }

  const handleSliderChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    applySoon(onChange, toValidValue(event.target.value === '' ? 0 : parseFloat(event.target.value)))
  }

  useWheelStep(sliderRef, (direction) => applyNow(value + direction * step))

  return (
    <RangeInputWrapper className={className}>
      {label && (
        <Label id={labelId} htmlFor={controlId} data-testid="range-input-label">
          {label}
        </Label>
      )}
      <RangeInputRow>
        <RangeSlider
          {...nameProps}
          id={controlId}
          aria-describedby={descriptionId}
          name={props.name}
          ref={sliderRef}
          onChange={handleSliderChange}
          value={value}
          step={step}
          {...props}
          type="range"
          style={inputStyles}
        />
        {/* It has the slider's name, but the label belongs to the slider */}
        <ControlLabelContext.Provider value={undefined}>
          <RangeNumberInput
            {...nameProps}
            name={props.name}
            onChange={applyNow}
            value={value}
            {...props}
            step={step}
            suffix={suffix}
            $hasSuffix={!!suffix}
          />
        </ControlLabelContext.Provider>
      </RangeInputRow>
    </RangeInputWrapper>
  )
}

export default RangeInput
