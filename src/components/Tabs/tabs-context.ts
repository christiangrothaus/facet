import { LucideProps } from 'lucide-react'
import { createContext, Dispatch, ForwardRefExoticComponent, RefAttributes, SetStateAction, useContext } from 'react'

export type TabDefinition = {
  /** Tells the tabs apart, so the selection survives a new name, e.g. in another language. Defaults to `name` */
  id?: string
  name: string
  icon?: ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>
}

export const getTabId = ({ id, name }: TabDefinition) => id ?? name

type TabsContextValue = {
  selectedTab: TabDefinition
  variant?: 'default' | 'main'
  setSelectedTab: Dispatch<SetStateAction<TabDefinition>>
}

export const TabsContext = createContext<TabsContextValue | undefined>(undefined)

export const useTabsContext = () => {
  const context = useContext(TabsContext)
  if (!context) {
    throw new Error('The parts of Tabs must be used within Tabs')
  }

  return context
}
