import { createContext, ReactNode, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react'
import { getSearchWords, matchesSearchWords } from '../../utils/search'

/** Counts a shown row in for as long as it stays shown; returns the function that counts it out again */
type RegisterRow = () => () => void

const registerNothing: RegisterRow = () => () => undefined

// The defaults are what sections and rows outside of `SectionSearchResults` get: no search, so everything shows
const SearchContext = createContext<{
  words: Array<string>
  registerRow: RegisterRow
}>({
  words: [],
  registerRow: registerNothing
})

export const CurrentSectionContext = createContext<{
  title: string
  registerRow: RegisterRow
}>({
  title: '',
  registerRow: registerNothing
})

export const SectionRowGroupContext = createContext<{
  hasMatch: boolean
  registerRow: RegisterRow
}>({
  hasMatch: false,
  registerRow: registerNothing
})

export const useRowCount = (): [number, RegisterRow] => {
  const [count, setCount] = useState(0)
  const registerRow = useCallback(() => {
    setCount((prev) => prev + 1)
    return () => setCount((prev) => prev - 1)
  }, [])
  return [count, registerRow]
}

/**
 * For `Section`: whether there is a search, whether it hides the section (none of its rows are shown), and the value for the
 * `CurrentSectionContext` provider its rows need. A hidden section has to keep rendering its rows, since
 * they are what reports the matches.
 */
export const useSectionSearch = (title: string) => {
  const { words } = useContext(SearchContext)
  const [rowCount, registerRow] = useRowCount()
  const isSearching = words.length > 0
  const currentSection = useMemo(
    () => ({
      title,
      registerRow
    }),
    [title, registerRow]
  )
  return {
    isSearching,
    isHidden: isSearching && rowCount === 0,
    currentSection
  }
}

/**
 * For `Section.Row`: whether the search shows it. Every word of the search has to appear in the row's section
 * title or in `text`, unless another row of its `Section.RowGroup` matches.
 */
export const useSectionRowSearch = (text: string) => {
  const { words, registerRow: registerWithSearch } = useContext(SearchContext)
  const { title: sectionTitle, registerRow: registerWithSection } = useContext(CurrentSectionContext)
  const { hasMatch: groupHasMatch, registerRow: registerWithGroup } = useContext(SectionRowGroupContext)
  const matches = matchesSearchWords(`${sectionTitle} ${text}`, words)
  const isShown = matches || groupHasMatch

  // Layout effects, so the counts are settled before paint and nothing flashes while they catch up
  useLayoutEffect(() => (matches ? registerWithGroup() : undefined), [matches, registerWithGroup])

  useLayoutEffect(() => {
    if (!isShown) return undefined
    const unregisterFromSection = registerWithSection()
    const unregisterFromSearch = registerWithSearch()
    return () => {
      unregisterFromSection()
      unregisterFromSearch()
    }
  }, [isShown, registerWithSection, registerWithSearch])

  return isShown
}

type SectionSearchResultsProps = {
  search: string
  /** Shown when no row matches the search */
  empty: ReactNode
  children?: ReactNode
}

/** Shows only the `Section.Row`s that match the search, and the `Section`s that have any */
export const SectionSearchResults = ({ search, empty, children }: SectionSearchResultsProps) => {
  const words = useMemo(() => getSearchWords(search), [search])
  const [rowCount, registerRow] = useRowCount()
  const value = useMemo(
    () => ({
      words,
      registerRow
    }),
    [words, registerRow]
  )

  return (
    <SearchContext.Provider value={value}>
      {children}
      {words.length > 0 && rowCount === 0 && empty}
    </SearchContext.Provider>
  )
}
