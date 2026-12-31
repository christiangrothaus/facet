import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react'
import { clamp } from 'lodash'
import { CSSProperties, KeyboardEventHandler, useLayoutEffect, useRef, useState } from 'react'
import { roundToPrecision } from '../../../utils/number'
import useControlLabel from '../../../hooks/use-control-label'
import useWaitingInput from '../../../hooks/use-waiting-input'
import useWheelStep from '../../../hooks/use-wheel-step'
import { useLabels } from '../../../providers/LabelsProvider'
import Label from '../../Label'
import { NumericInputProps } from '../Input.types'
import {
  NumberInputField,
  NumberInputWrapper,
  Stepper,
  StepperButton,
  StyledNumberInput,
  Suffix,
  SUFFIX_WIDTH_VAR
} from './NumberInput.styles'

/** What was typed, shown until the field is left or Enter is pressed, even if it isn't a value the field can take */
type Draft = {
  text: string
  /** The field it was typed in; a form can give the input another one, e.g. of the next selected layer */
  name?: string
  /** Applies a typed value that is out of range, to the field and with the limits from when it was typed */
  applyLimit?: () => void
}

export type NumberInputProps = NumericInputProps & {
  /** Id of the element that names the field, for one that shares its label with another control, e.g. a slider */
  'aria-labelledby'?: string
  /** Hides the up/down buttons, for narrow fields that sit next to another control, e.g. a slider */
  hideStepper?: boolean
  /** Test id of the field */
  'data-testid'?: string
}

const NumberInput = ({
  onChange,
  value,
  precision,
  className,
  name,
  hideStepper,
  suffix,
  label,
  'aria-label': ariaLabel,
  ...rest
}: NumberInputProps) => {
  const labels = useLabels()
  const { controlId, labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })

  // Ensure that the value is not null or undefined
  value = typeof value === 'number' ? value : 0

  // Measure the suffix so the field reserves exactly its width and the value is never drawn under it
  const suffixRef = useRef<HTMLSpanElement>(null)
  const [suffixWidth, setSuffixWidth] = useState(0)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<Draft>()
  const draftRef = useRef(draft)
  draftRef.current = draft

  useLayoutEffect(() => {
    const suffixElement = suffixRef.current
    if (!suffixElement) {
      setSuffixWidth(0)
      return
    }

    const measure = () => setSuffixWidth(suffixElement.getBoundingClientRect().width)
    measure()

    // Re-measure if the width changes after the first layout (e.g. the font finishes loading)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(suffixElement)
    return () => observer.disconnect()
  }, [suffix])

  const round = (number: number) => (precision ? roundToPrecision(number, precision) : number)
  const limit = (number: number) => clamp(round(number), rest.min ?? -Infinity, rest.max ?? Infinity)
  const parse = (text: string) => round(text === '' ? 0 : parseFloat(text))

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value
    const typed = parse(text)
    const limited = limit(typed)
    // The browser reports no text for an unfinished number, e.g. only a minus sign
    const isUnfinished = !!event.target.validity?.badInput
    const isOutOfRange = !isUnfinished && typed !== limited

    setDraft({
      text,
      name,
      applyLimit: isOutOfRange ? () => onChange(limited) : undefined
    })
    if (!isUnfinished && !isOutOfRange) onChange(typed)
  }

  const discardDraft = () => {
    draftRef.current = undefined
    setDraft(undefined)
  }

  /** Ends typing; a value out of range wasn't applied yet */
  const commitDraft = () => {
    const applyLimit = draftRef.current?.applyLimit
    discardDraft()
    applyLimit?.()
  }

  useWaitingInput(commitDraft)

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (event.key === 'e') {
      event.preventDefault()
    }

    if (event.key === 'Enter') {
      commitDraft()
    }
  }

  const handleStep = (direction: 1 | -1) => {
    discardDraft()
    onChange(limit(value + direction * (rest.step || 1)))
  }

  useWheelStep(wrapperRef, handleStep)

  // Keep the focus where it is (usually the field) when clicking a stepper button
  const preventFocus = (event: React.MouseEvent) => {
    event.preventDefault()
  }

  return (
    <NumberInputWrapper
      ref={wrapperRef}
      className={className}
      style={suffix ? ({ [SUFFIX_WIDTH_VAR]: `${suffixWidth}px` } as CSSProperties) : undefined}
    >
      {label && (
        <Label id={labelId} htmlFor={controlId}>
          {label}
        </Label>
      )}
      <NumberInputField>
        <StyledNumberInput
          {...nameProps}
          id={controlId}
          aria-describedby={descriptionId}
          name={name}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          value={draft && draft.name === name ? draft.text : value}
          {...rest}
          $hasStepper={!hideStepper}
          $hasSuffix={!!suffix}
          type="number"
        />
        {suffix && (
          <Suffix ref={suffixRef} $hasStepper={!hideStepper}>
            {suffix}
          </Suffix>
        )}
        {!hideStepper && (
          <Stepper>
            <StepperButton
              type="button"
              tabIndex={-1}
              aria-label={labels.increase}
              onMouseDown={preventFocus}
              onClick={() => handleStep(1)}
            >
              <ChevronUpIcon size={12} strokeWidth={2.5} />
            </StepperButton>
            <StepperButton
              type="button"
              tabIndex={-1}
              aria-label={labels.decrease}
              onMouseDown={preventFocus}
              onClick={() => handleStep(-1)}
            >
              <ChevronDownIcon size={12} strokeWidth={2.5} />
            </StepperButton>
          </Stepper>
        )}
      </NumberInputField>
    </NumberInputWrapper>
  )
}

export default NumberInput
