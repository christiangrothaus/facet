import { createContext, ReactNode, useContext, useId } from 'react'

type ControlLabel = {
  /** The id a control needs for the row's title to activate or focus it */
  controlId: string
  labelId: string
  descriptionId?: string
}

/** The title of the surrounding `Section.Row`. A control with parts of its own sets it to `undefined` for them */
export const ControlLabelContext = createContext<ControlLabel | undefined>(undefined)

type Options = {
  label?: ReactNode
  'aria-label'?: string
}

/**
 * Names an input: after its `aria-label`, its visible `label`, or the title of its `Section.Row`, in that order.
 * Leave `controlId` out where a click on the label must do nothing, e.g. for a button that opens a popup.
 */
const useControlLabel = ({ label, 'aria-label': ariaLabel }: Options) => {
  const id = useId()
  const row = useContext(ControlLabelContext)
  const rowLabel = label ? undefined : row
  const labelId = rowLabel && !ariaLabel ? rowLabel.labelId : `${id}-label`
  const isNamedByLabel = !ariaLabel && Boolean(label || rowLabel)

  return {
    controlId: rowLabel?.controlId ?? id,
    labelId,
    /** Whether an element with `labelId` names the control */
    isNamedByLabel,
    nameProps: {
      'aria-label': ariaLabel,
      'aria-labelledby': isNamedByLabel ? labelId : undefined
    },
    descriptionId: rowLabel?.descriptionId
  }
}

export default useControlLabel
