import { ChevronDownIcon } from 'lucide-react'
import { ReactNode, useId, useState } from 'react'
import {
  CollapseChevron,
  SectionHeader,
  SectionTitle,
  SectionTitleButton,
  StyledSection,
  StyledSectionRows
} from './Section.styles'
import { SectionBody } from './SectionBody'
import { SectionRow } from './SectionRow'
import { SectionRowGroup } from './SectionRowGroup'
import { SectionRows } from './SectionRows'
import { SectionRowTitle } from './SectionRowTitle'
import { CurrentSectionContext, useSectionSearch } from './SectionSearch'

type SectionProps = {
  title: string
  icon?: ReactNode
  /** Controls shown at the end of the header row, hidden while the section is collapsed */
  actions?: ReactNode
  /** Lets the title toggle the content */
  collapsible?: boolean
  /** Starts collapsed to the header, only used with `collapsible` */
  defaultCollapsed?: boolean
  children?: ReactNode
  className?: string
}

/** A titled frame around `Section.Row`s, with a divider between them, or around a `Section.Body` with other content */
export const Section = ({
  title,
  icon,
  actions,
  collapsible = false,
  defaultCollapsed = false,
  children,
  className
}: SectionProps) => {
  const { isSearching, isHidden, currentSection } = useSectionSearch(title)
  const [isToggledClosed, setIsToggledClosed] = useState(collapsible && defaultCollapsed)
  const contentId = useId()
  // Rows have to render to be found, so a search opens every section
  const isCollapsed = isToggledClosed && !isSearching
  const hasToggle = collapsible && !isSearching

  const handleToggle = () => setIsToggledClosed((prev) => !prev)

  const titleContent = (
    <>
      {icon}
      {title}
    </>
  )

  return (
    <StyledSection className={className} aria-label={title} hidden={isHidden}>
      <SectionHeader $isCollapsed={isCollapsed}>
        <SectionTitle>
          {hasToggle ? (
            <SectionTitleButton
              type="button"
              aria-expanded={!isCollapsed}
              aria-controls={contentId}
              onClick={handleToggle}
            >
              <CollapseChevron initial={false} animate={{ rotate: isCollapsed ? -90 : 0 }}>
                <ChevronDownIcon size={16} />
              </CollapseChevron>
              {titleContent}
            </SectionTitleButton>
          ) : (
            titleContent
          )}
        </SectionTitle>
        {!isCollapsed && actions}
      </SectionHeader>
      {!isCollapsed && (
        <StyledSectionRows id={contentId}>
          <CurrentSectionContext.Provider value={currentSection}>{children}</CurrentSectionContext.Provider>
        </StyledSectionRows>
      )}
    </StyledSection>
  )
}

Section.Row = SectionRow
Section.RowGroup = SectionRowGroup
Section.RowTitle = SectionRowTitle
Section.Rows = SectionRows
Section.Body = SectionBody
