import { InfoIcon } from 'lucide-react'
import Label from '../../Label'
import Tooltip from '../../Tooltip'
import { StyledInputLabel, TooltipIcon } from './InputLabel.styles'

type Props = {
  /** Id for the label, which names the input */
  id: string
  /** Id of the input */
  htmlFor: string
  label?: string
  tooltip?: string
}

/** The label of a checkbox or radio, with an info icon for its tooltip */
const InputLabel = ({ id, htmlFor, label, tooltip }: Props) => {
  return (
    <StyledInputLabel>
      {label && (
        <Label id={id} htmlFor={htmlFor}>
          {label}
        </Label>
      )}
      {tooltip && (
        <Tooltip content={tooltip}>
          <TooltipIcon role="img" aria-label={tooltip}>
            <InfoIcon size={16} />
          </TooltipIcon>
        </Tooltip>
      )}
    </StyledInputLabel>
  )
}

export default InputLabel
