import { AnimatePresence } from 'motion/react'
import { useLayoutEffect } from 'react'
import useControlLabel from '../../../hooks/use-control-label'
import { useRadioGroup } from '../RadioGroup/RadioGroup'
import { InputBaseProps } from '../Input.types'
import InputLabel from '../InputLabel'
import { RadioCircle, RadioDot, StyledRadioInput } from './RadioInput.styles'

const DOT_ANIMATION = {
  initial: { scale: 0 },
  animate: { scale: 1 },
  exit: { scale: 0 },
  transition: { duration: 0.15 }
}

const NEXT_KEYS = ['ArrowRight', 'ArrowDown']
const PREVIOUS_KEYS = ['ArrowLeft', 'ArrowUp']

/** An option of an `Input.RadioGroup`, which holds the selected value and the name */
export type RadioInputProps<T = unknown> = Pick<InputBaseProps<T>, 'value' | 'label' | 'className'> & {
  /** Explanation shown by an info icon next to the label */
  tooltip?: string
}

const RadioInput = <T,>({ label, tooltip, value, className }: RadioInputProps<T>) => {
  const { name, radioValue, setRadioValue, tabbableValue, registerValue } = useRadioGroup<T>()
  const { controlId, labelId, nameProps } = useControlLabel({ label })
  const isChecked = value === radioValue

  useLayoutEffect(() => registerValue(value), [registerValue, value])

  const handleChange = () => {
    setRadioValue(value)
  }

  // Arrow keys move the selection to the neighboring radio of the group, like native radios
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const direction = NEXT_KEYS.includes(event.key) ? 1 : PREVIOUS_KEYS.includes(event.key) ? -1 : 0
    const group = event.currentTarget.closest('[role="radiogroup"]')

    if (!direction || !group) return

    event.preventDefault()
    const radios = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
    const next = radios[(radios.indexOf(event.currentTarget) + direction + radios.length) % radios.length]
    next.focus()
    next.click()
  }

  return (
    <StyledRadioInput className={className}>
      <InputLabel id={labelId} htmlFor={controlId} label={label} tooltip={tooltip} />
      <RadioCircle
        {...nameProps}
        id={controlId}
        type="button"
        role="radio"
        aria-checked={isChecked}
        tabIndex={value === tabbableValue ? 0 : -1}
        $checked={isChecked}
        onClick={handleChange}
        onKeyDown={handleKeyDown}
      >
        <AnimatePresence initial={false}>{isChecked && <RadioDot key="dot" {...DOT_ANIMATION} />}</AnimatePresence>
      </RadioCircle>
      <input type="hidden" name={name} value={value as unknown as string} />
    </StyledRadioInput>
  )
}

export default RadioInput
