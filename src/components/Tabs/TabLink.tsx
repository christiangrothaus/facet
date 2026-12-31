import { TabLinkButton, TabLinkWrapper } from './TabLink.styles'
import { getTabId, TabDefinition, useTabsContext } from './tabs-context'

type TabLinkProps = {
  tab: TabDefinition
  /** The tab that is in the Tab order: the selected one, or the first one when none of the tabs is selected */
  isTabbable: boolean
  /** How many tabs share the row */
  tabCount: number
}

export const TabLink = ({ tab, isTabbable, tabCount }: TabLinkProps) => {
  const { selectedTab, setSelectedTab, variant } = useTabsContext()
  const isMainVariant = variant === 'main'
  const isSelectedTab = getTabId(selectedTab) === getTabId(tab)

  const handleClick = () => {
    setSelectedTab(tab)
  }

  return (
    <TabLinkWrapper>
      <TabLinkButton
        type="button"
        role="tab"
        aria-selected={isSelectedTab}
        // Only one tab is in the Tab order; the arrow keys move between tabs
        tabIndex={isTabbable ? 0 : -1}
        $isMainVariant={isMainVariant}
        $isSelected={isSelectedTab}
        $tabCount={tabCount}
        onClick={handleClick}
      >
        {tab.icon && <tab.icon size={16} />}
        <span>{tab.name}</span>
      </TabLinkButton>
    </TabLinkWrapper>
  )
}
