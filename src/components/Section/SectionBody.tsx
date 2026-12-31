import { ComponentPropsWithoutRef } from 'react'
import { StyledSectionBody } from './Section.styles'

type SectionBodyProps = ComponentPropsWithoutRef<'div'> & {
  /** Scrolls content that doesn't fit. Off by default, because it clips the focus rings of controls at the edges */
  isScrollable?: boolean
}

/** Padded body for free-form content (form fields, lists) in place of rows */
export const SectionBody = ({ isScrollable = false, ...props }: SectionBodyProps) => (
  <StyledSectionBody $isScrollable={isScrollable} {...props} />
)
