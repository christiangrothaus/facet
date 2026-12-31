import { ReactNode } from 'react'
import { StyledSectionRows } from './Section.styles'

type SectionRowsProps = {
  children?: ReactNode
}

/** Puts dividers between rows that are nested in another element, as a section does between its own children */
export const SectionRows = ({ children }: SectionRowsProps) => <StyledSectionRows>{children}</StyledSectionRows>
