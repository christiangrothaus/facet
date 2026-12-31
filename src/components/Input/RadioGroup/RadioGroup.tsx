import React, { ReactNode, useCallback, useState } from 'react'
import useControlLabel, { ControlLabelContext } from '../../../hooks/use-control-label'
import { InputBaseProps } from '../Input.types'
import { GroupLabel } from '../InputLabel/InputLabel.styles'
import { StyledRadioGroup } from './RadioGroup.styles'

export type RadioGroupProps<T = unknown> = InputBaseProps<T> & {
  /** Required here, because the radios share it */
  name: string
  /** The `Input.Radio`s to choose from */
  children: ReactNode
}

type RadioGroupContextProps<T = unknown> = {
  name: string
  radioValue: T
  setRadioValue: (value: T) => void
  /** The radio in the Tab order: the checked one, or the first one when none of them is checked */
  tabbableValue: T
  /** Adds a radio's value to the group, in mount order; returns the function that removes it */
  registerValue: (value: T) => () => void
}

const RadioGroupContext = React.createContext<RadioGroupContextProps>({
  name: '',
  radioValue: undefined as unknown as never,
  setRadioValue: () => {},
  tabbableValue: undefined as unknown as never,
  registerValue: () => () => {}
})

export const useRadioGroup = <T,>() => {
  const context = React.useContext(RadioGroupContext)
  return context as RadioGroupContextProps<T>
}

// Controlled: the selected radio always reflects `value`, so external updates are picked up
const RadioGroup = <T,>({
  name,
  value,
  children,
  onChange,
  label,
  className,
  'aria-label': ariaLabel
}: RadioGroupProps<T>) => {
  const { labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const [values, setValues] = useState<ReadonlyArray<T>>([])
  const tabbableValue = values.includes(value) ? value : values[0]

  const registerValue = useCallback((radioValue: T) => {
    setValues((prev) => [...prev, radioValue])
    return () => setValues((prev) => prev.filter((prevValue) => prevValue !== radioValue))
  }, [])

  const setRadioValue = (newValue: T) => {
    if (newValue !== value) {
      onChange(newValue)
    }
  }

  return (
    <RadioGroupContext.Provider
      value={
        {
          name,
          radioValue: value,
          setRadioValue,
          tabbableValue,
          registerValue
        } as RadioGroupContextProps
      }
    >
      <StyledRadioGroup
        {...nameProps}
        role="radiogroup"
        aria-describedby={descriptionId}
        className={className}
        $hasLabel={Boolean(label)}
      >
        {label && <GroupLabel id={labelId}>{label}</GroupLabel>}
        <ControlLabelContext.Provider value={undefined}>{children}</ControlLabelContext.Provider>
      </StyledRadioGroup>
    </RadioGroupContext.Provider>
  )
}

export default RadioGroup
