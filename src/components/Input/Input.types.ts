/** What every part of `Input` takes */
export type InputBaseProps<T> = {
  /** Current value; for a radio, the value it selects */
  value: T
  /** Called with the new value when the user changes it */
  onChange: (value: T) => void
  /** Name of the form field, set on the native elements of the control */
  name?: string
  /** Visible label, which also names the control */
  label?: string
  /** Names the control when there is no visible label or row title; wins over both */
  'aria-label'?: string
  /** Class of the outermost element, e.g. from `styled(Input.Text)` */
  className?: string
}

/** What the parts that edit a number take */
export type NumericInputProps = InputBaseProps<number> & {
  /** Lowest value; a lower one is raised to it */
  min?: number
  /** Highest value; a higher one is lowered to it */
  max?: number
  /** How much an arrow key, the mouse wheel or a stepper button changes the value; 1 by default */
  step?: number
  /** Number of decimal places the value is rounded to; without it or with 0, it isn't rounded */
  precision?: number
  /** Unit shown after the value, e.g. "%" */
  suffix?: string
}
