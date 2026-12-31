import { ReactNode, useId, useMemo } from 'react'
import { ControlLabelContext } from '../../hooks/use-control-label'
import {
  SectionRowControl,
  SectionRowDescription,
  SectionRowText,
  StyledSectionRow,
  StyledSectionRowTitle
} from './Section.styles'
import { useSectionRowSearch } from './SectionSearch'

type SectionRowProps = {
  title: string
  description?: ReactNode
  /** Test id for the description, for descriptions that change with the row's control */
  descriptionTestId?: string
  /** Fixed width for the control column, e.g. for sliders that would otherwise shrink to nothing */
  controlWidth?: string
  /** Extra words `SectionSearchResults` finds this row by, besides its section title, title and description */
  keywords?: string
  /**
   * Searched in place of the description. For descriptions that change with the row's control, so that the row
   * doesn't drop out of the search results while it is being changed.
   */
  searchDescription?: string
  /** For a row with several controls of their own names, which the title names as a group instead */
  isGroup?: boolean
  children?: ReactNode
}

/**
 * A title and description, with a control at the end of the row. They name and describe the input inside
 * (see `useControlLabel`), so it needs no `aria-label`.
 */
export const SectionRow = ({
  title,
  description,
  descriptionTestId,
  controlWidth,
  keywords = '',
  searchDescription = typeof description === 'string' ? description : '',
  isGroup = false,
  children
}: SectionRowProps) => {
  const id = useId()
  const labelId = `${id}-title`
  const descriptionId = description ? `${id}-description` : undefined

  const controlLabel = useMemo(
    () => ({
      controlId: id,
      labelId,
      descriptionId
    }),
    [descriptionId, id, labelId]
  )

  const groupProps = isGroup && {
    role: 'group',
    'aria-labelledby': labelId,
    'aria-describedby': descriptionId
  }

  const isShown = useSectionRowSearch(`${title} ${searchDescription} ${keywords}`)
  if (!isShown) return null

  return (
    <StyledSectionRow>
      <SectionRowText>
        <StyledSectionRowTitle as={isGroup ? 'span' : 'label'} id={labelId} htmlFor={isGroup ? undefined : id}>
          {title}
        </StyledSectionRowTitle>
        {description && (
          <SectionRowDescription id={descriptionId} data-testid={descriptionTestId}>
            {description}
          </SectionRowDescription>
        )}
      </SectionRowText>
      <SectionRowControl $width={controlWidth} {...groupProps}>
        <ControlLabelContext.Provider value={isGroup ? undefined : controlLabel}>
          {children}
        </ControlLabelContext.Provider>
      </SectionRowControl>
    </StyledSectionRow>
  )
}
