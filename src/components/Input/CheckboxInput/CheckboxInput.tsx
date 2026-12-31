import { CheckIcon } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import useControlLabel from '../../../hooks/use-control-label'
import { InputBaseProps } from '../Input.types'
import InputLabel from '../InputLabel'
import { CheckboxBox, CheckboxInputWrapper, CheckMark } from './CheckboxInput.styles'

const CHECK_MARK_ANIMATION = {
  initial: {
    scale: 0.4,
    opacity: 0
  },
  animate: {
    scale: 1,
    opacity: 1
  },
  exit: {
    scale: 0.4,
    opacity: 0
  },
  transition: { duration: 0.15 }
}

export type CheckboxInputProps = InputBaseProps<boolean> & {
  /** Explanation shown by an info icon next to the label */
  tooltip?: string
  /** Shows the checkbox dimmed and keeps it from being changed */
  disabled?: boolean
}

const CheckboxInput = ({
  label,
  tooltip,
  value,
  name,
  className,
  disabled,
  onChange,
  'aria-label': ariaLabel
}: CheckboxInputProps) => {
  const { controlId, labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })

  const handleChange = () => {
    if (!disabled) {
      onChange(!value)
    }
  }

  return (
    <CheckboxInputWrapper className={className}>
      <InputLabel id={labelId} htmlFor={controlId} label={label} tooltip={tooltip} />
      <CheckboxBox
        {...nameProps}
        id={controlId}
        type="button"
        name={name}
        role="checkbox"
        aria-checked={value}
        aria-describedby={descriptionId}
        disabled={disabled}
        $checked={value}
        onClick={handleChange}
      >
        <AnimatePresence initial={false}>
          {value && (
            <CheckMark key="check" {...CHECK_MARK_ANIMATION}>
              <CheckIcon size={14} strokeWidth={3} />
            </CheckMark>
          )}
        </AnimatePresence>
      </CheckboxBox>
    </CheckboxInputWrapper>
  )
}

export default CheckboxInput
