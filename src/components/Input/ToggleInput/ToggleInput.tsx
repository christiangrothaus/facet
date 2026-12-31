import { Transition, useAnimation } from 'motion/react'
import { useEffect } from 'react'
import useControlLabel from '../../../hooks/use-control-label'
import Label from '../../Label'
import { InputBaseProps } from '../Input.types'
import {
  TOGGLE_THUMB_INSET,
  TOGGLE_THUMB_SIZE,
  TOGGLE_TRACK_WIDTH,
  TOGGLE_TRANSITION_MS,
  ToggleFill,
  ToggleThumb,
  ToggleTrack,
  ToggleWrapper
} from './ToggleInput.styles'

const TRANSITION: Transition = {
  duration: TOGGLE_TRANSITION_MS / 1000
}

// Thumb `left` inside the track's padding box (the track has a 1px border on each side)
const THUMB_LEFT_OFF = TOGGLE_THUMB_INSET
const THUMB_LEFT_ON = TOGGLE_TRACK_WIDTH - 2 - TOGGLE_THUMB_INSET - TOGGLE_THUMB_SIZE

export type ToggleInputProps = InputBaseProps<boolean>

const ToggleInput = ({ value, onChange, name, label, className, 'aria-label': ariaLabel }: ToggleInputProps) => {
  const { controlId, labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const sliderControls = useAnimation()

  const handleChange = () => {
    onChange(!value)
  }

  useEffect(() => {
    sliderControls.start({
      left: value ? THUMB_LEFT_ON : THUMB_LEFT_OFF,
      y: '-50%',
      scaleX: [1, 1.25, 1],
      scaleY: [1, 0.65, 1]
    })
  }, [value])

  return (
    <ToggleWrapper className={className}>
      {label && (
        <Label id={labelId} htmlFor={controlId}>
          {label}
        </Label>
      )}
      <ToggleTrack
        {...nameProps}
        id={controlId}
        type="button"
        name={name}
        aria-pressed={value}
        aria-describedby={descriptionId}
        onClick={handleChange}
      >
        <ToggleFill initial={{ opacity: value ? 1 : 0 }} animate={{ opacity: value ? 1 : 0 }} transition={TRANSITION} />
        <ToggleThumb
          $isOn={value}
          initial={{
            left: value ? THUMB_LEFT_ON : THUMB_LEFT_OFF,
            y: '-50%'
          }}
          animate={sliderControls}
          transition={TRANSITION}
        />
      </ToggleTrack>
    </ToggleWrapper>
  )
}

export default ToggleInput
