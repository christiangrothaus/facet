import { ReactNode } from 'react'
import { StyledSectionRowTitle } from './Section.styles'

type SectionRowTitleProps = {
  children?: ReactNode
}

/** The look of a row's title, for content with another layout than `Section.Row` */
export const SectionRowTitle = ({ children }: SectionRowTitleProps) => (
  <StyledSectionRowTitle>{children}</StyledSectionRowTitle>
)
