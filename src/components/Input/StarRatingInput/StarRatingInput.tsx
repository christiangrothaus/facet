import { StarIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import useControlLabel from '../../../hooks/use-control-label'
import { useLabels } from '../../../providers/LabelsProvider'
import { InputBaseProps } from '../Input.types'
import { GroupLabel } from '../InputLabel/InputLabel.styles'
import { STAR_RATING_ICON_SIZE, StarRatingGroup, StarRatingStar } from './StarRatingInput.styles'

/** Its `value` is 0 while nothing is selected yet */
export type StarRatingInputProps = InputBaseProps<number> & {
  /** Number of stars, which is the highest rating */
  max: number
}

/** A row of stars that works like a radio group: one tab stop, arrow keys move the rating */
const StarRatingInput = ({
  value,
  onChange,
  max,
  name,
  label,
  className,
  'aria-label': ariaLabel
}: StarRatingInputProps) => {
  const labels = useLabels()
  const { labelId, nameProps, descriptionId } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const [hoveredValue, setHoveredValue] = useState<number | null>(null)
  const starRefs = useRef<(HTMLButtonElement | null)[]>([])

  const shownValue = hoveredValue ?? value
  const stars = Array.from({ length: max }, (_, index) => index + 1)

  const select = (rating: number) => {
    onChange(rating)
    starRefs.current[rating - 1]?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, star: number) => {
    // Before a rating is chosen, the first arrow press selects the focused star instead of stepping past it
    const hasRating = value > 0
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        event.preventDefault()
        select(hasRating ? Math.min(star + 1, max) : star)
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        event.preventDefault()
        select(hasRating ? Math.max(star - 1, 1) : star)
        break
      case 'Home':
        event.preventDefault()
        select(1)
        break
      case 'End':
        event.preventDefault()
        select(max)
        break
    }
  }

  return (
    <StarRatingGroup
      {...nameProps}
      role="radiogroup"
      aria-describedby={descriptionId}
      className={className}
      $hasLabel={Boolean(label)}
      onMouseLeave={() => setHoveredValue(null)}
    >
      {label && <GroupLabel id={labelId}>{label}</GroupLabel>}
      {stars.map((star) => (
        <StarRatingStar
          key={star}
          ref={(element) => {
            starRefs.current[star - 1] = element
          }}
          type="button"
          name={name}
          role="radio"
          aria-checked={star === value}
          aria-label={labels.stars(star)}
          // Only the selected star (or the first one before a rating is chosen) is a tab stop
          tabIndex={star === (value || 1) ? 0 : -1}
          data-testid={`star-rating-${star}`}
          $isFilled={star <= shownValue}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHoveredValue(star)}
          onKeyDown={(event) => handleKeyDown(event, star)}
        >
          <StarIcon size={STAR_RATING_ICON_SIZE} aria-hidden="true" />
        </StarRatingStar>
      ))}
    </StarRatingGroup>
  )
}

export default StarRatingInput
