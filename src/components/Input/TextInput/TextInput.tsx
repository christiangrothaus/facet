import { forwardRef, Ref, useMemo, useState } from 'react'
import useControlLabel from '../../../hooks/use-control-label'
import Label from '../../Label'
import { InputBaseProps } from '../Input.types'
import { StyledTextInput, TextInputField, TextInputPrepend, TextInputWrapper } from './TextInput.styles'

type TextInputOwnProps = {
  /** Shown while the field is empty */
  placeholder?: string
  /** Native tooltip of the field */
  title?: string
  /** Content at the start of the field, e.g. an icon */
  prepend?: React.ReactNode
  /** Called for every key pressed in the field */
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>
  /** Marks the value as invalid */
  'aria-invalid'?: boolean
}

type EditableProps = InputBaseProps<string> &
  TextInputOwnProps & {
    /** Shows the value without letting it be edited; `onChange` is left out then */
    readOnly?: false
  }

type ReadOnlyProps = Omit<InputBaseProps<string>, 'onChange'> &
  TextInputOwnProps & {
    readOnly: true
    onChange?: never
  }

export type TextInputProps = EditableProps | ReadOnlyProps

const TextInput = (
  { className, onChange, name, value, prepend, label, 'aria-label': ariaLabel, ...props }: TextInputProps,
  ref: Ref<HTMLInputElement>
) => {
  const { controlId, labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const [prependRef, setPrependRef] = useState<HTMLDivElement | null>(null)

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value)
  }

  const inputStyle: React.CSSProperties = useMemo(
    () => ({
      paddingLeft: prependRef?.clientWidth ?? undefined
    }),
    [prependRef]
  )

  return (
    <TextInputWrapper className={className}>
      {label && (
        <Label id={labelId} htmlFor={controlId} data-testid="text-input-label">
          {label}
        </Label>
      )}
      <TextInputField>
        {prepend && <TextInputPrepend ref={setPrependRef}>{prepend}</TextInputPrepend>}
        <StyledTextInput
          {...nameProps}
          id={controlId}
          aria-describedby={descriptionId}
          name={name}
          value={value}
          onChange={handleChange}
          {...props}
          style={inputStyle}
          type="text"
          ref={ref}
        />
      </TextInputField>
    </TextInputWrapper>
  )
}

export default forwardRef(TextInput)
