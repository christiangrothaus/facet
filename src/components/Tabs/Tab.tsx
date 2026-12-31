import { ReactNode } from 'react'
import { StyledTab } from './Tab.styles'
import { getTabId, TabDefinition, useTabsContext } from './tabs-context'

type TabProps<T extends TabDefinition> = {
  /** The entry of `tabs` this panel belongs to */
  tab: T
  children?: ReactNode
}

/** The panel of a tab, only rendered while that tab is selected. It scrolls, so it clips focus rings at its edges */
export const Tab = <T extends TabDefinition>({ tab, children }: TabProps<T>) => {
  const { selectedTab } = useTabsContext()

  return getTabId(selectedTab) === getTabId(tab) ? <StyledTab>{children}</StyledTab> : null
}
