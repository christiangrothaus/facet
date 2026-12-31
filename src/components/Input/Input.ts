import CheckboxInput from './CheckboxInput/CheckboxInput'
import ColorInput from './ColorInput/ColorInput'
import NumberInput from './NumberInput/NumberInput'
import RadioGroup from './RadioGroup/RadioGroup'
import RadioInput from './RadioInput/RadioInput'
import RangeInput from './RangeInput/RangeInput'
import SelectInput from './SelectInput/SelectInput'
import StarRatingInput from './StarRatingInput/StarRatingInput'
import TextInput from './TextInput/TextInput'
import ToggleInput from './ToggleInput/ToggleInput'

/** Every input, as a part of one namespace. Their props build on `InputBaseProps` */
const Input = {
  Text: TextInput,
  Number: NumberInput,
  Range: RangeInput,
  Color: ColorInput,
  Checkbox: CheckboxInput,
  Toggle: ToggleInput,
  Select: SelectInput,
  RadioGroup,
  Radio: RadioInput,
  StarRating: StarRatingInput
}

export default Input
