import { Dispatch, ReactNode, SetStateAction } from 'react'
import { Tab } from './Tab'
import { TabLinks } from './TabLinks'
import { StyledTabs } from './Tabs.styles'
import { TabDefinition, TabsContext } from './tabs-context'

type TabsProps<T extends ReadonlyArray<TabDefinition>> = {
  /** A `Tabs.Tab` for each tab. Leave it out to render only the row, and draw the selected panel elsewhere */
  children?: ReactNode
  variant?: 'default' | 'main'
  tabs: T
  selectedTab: T[number]
  setSelectedTab: Dispatch<SetStateAction<T[number]>>
}

const Tabs = <T extends ReadonlyArray<TabDefinition>>({
  children,
  tabs,
  selectedTab,
  setSelectedTab,
  variant
}: TabsProps<T>) => {
  return (
    <TabsContext.Provider
      value={{
        selectedTab,
        variant,
        setSelectedTab
      }}
    >
      <StyledTabs>
        <TabLinks tabs={tabs} />
        {children}
      </StyledTabs>
    </TabsContext.Provider>
  )
}

Tabs.Tab = Tab

export default Tabs
