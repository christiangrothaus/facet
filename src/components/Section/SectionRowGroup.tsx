import { ReactNode, useMemo } from 'react'
import { SectionRowGroupContext, useRowCount } from './SectionSearch'

type SectionRowGroupProps = {
  children?: ReactNode
}

/**
 * Rows that belong together, such as an option and the rows that only show while it is on. The search
 * shows all of them when one matches. Rows that aren't rendered can't match, so give the row that controls them
 * `keywords` they would be searched for.
 */
export const SectionRowGroup = ({ children }: SectionRowGroupProps) => {
  const [matchCount, registerRow] = useRowCount()
  const value = useMemo(
    () => ({
      hasMatch: matchCount > 0,
      registerRow
    }),
    [matchCount, registerRow]
  )
  return <SectionRowGroupContext.Provider value={value}>{children}</SectionRowGroupContext.Provider>
}
