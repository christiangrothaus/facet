import { useId } from 'react'
import useControlLabel from '../../../hooks/use-control-label'
import Dropdown from '../../Dropdown'
import Label from '../../Label'
import MenuItem from '../../MenuItem'
import { InputBaseProps } from '../Input.types'
import { SelectorButton, SelectorChevron, SelectorField, SelectorWrapper } from './SelectInput.styles'

const NBSP = ' '

export type SelectOption<T = string | number | undefined> = {
  /** Passed to `onChange` when the option is selected */
  value: T
  /** Shown in the popup, and in the input while it is selected */
  label: React.ReactNode
}

export type SelectInputProps<T = string | number> = Omit<InputBaseProps<T>, 'value'> & {
  /** Value of the selected option; left out while none is selected */
  value?: T
  /** Choices in the popup, in this order */
  options: Array<SelectOption<T>>
}

// A select built on the shared Dropdown: an input-style trigger with the same menu as the other dropdowns
const SelectInput = ({
  label,
  name,
  value,
  options,
  className,
  onChange,
  'aria-label': ariaLabel
}: SelectInputProps) => {
  const { labelId, isNamedByLabel, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const triggerId = useId()
  const nameId = ariaLabel || isNamedByLabel ? labelId : undefined
  const displayValue = options.find((option) => option.value === value)?.label

  return (
    <SelectorWrapper className={className}>
      {label && <Label id={ariaLabel ? undefined : labelId}>{label}</Label>}
      {ariaLabel && (
        <span id={labelId} hidden>
          {ariaLabel}
        </span>
      )}
      <SelectorField>
        <Dropdown
          preferredPlacement="bottom-start"
          matchTriggerWidth
          popupRole="listbox"
          popupLabelledBy={nameId}
          renderTrigger={({ ref, onClick, onKeyDown, isOpen }) => (
            <SelectorButton
              ref={ref}
              id={triggerId}
              type="button"
              name={name}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              // With itself, so the value is part of the name
              aria-labelledby={nameId && `${nameId} ${triggerId}`}
              aria-describedby={descriptionId}
              onClick={onClick}
              onKeyDown={onKeyDown}
            >
              {/* Non-breaking space keeps the button one line tall when nothing is selected */}
              {displayValue || NBSP}
              <SelectorChevron $isOpen={isOpen} size={16} />
            </SelectorButton>
          )}
        >
          {null}
          {options.map((option) => (
            <MenuItem key={option.value} checked={option.value === value} onClick={() => onChange(option.value)}>
              {option.label}
            </MenuItem>
          ))}
        </Dropdown>
      </SelectorField>
    </SelectorWrapper>
  )
}

export default SelectInput
