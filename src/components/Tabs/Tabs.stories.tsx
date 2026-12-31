import { CircleIcon, LayersIcon, PaletteIcon, SettingsIcon } from 'lucide-react'
import { expect, fireEvent, fn, screen, spyOn, waitFor } from 'storybook/test'
import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { mountRerenderable, TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import ErrorBoundary from '../ErrorBoundary'
import { Stateful } from '../../../.storybook/Stateful'
import { TabLinks } from './TabLinks'
import Tabs from './Tabs'
import { TabDefinition, TabsContext } from './tabs-context'

const TABS: ReadonlyArray<TabDefinition> = [
  {
    name: 'General',
    icon: SettingsIcon
  },
  {
    name: 'Appearance',
    icon: PaletteIcon
  },
  {
    name: 'Layers',
    icon: LayersIcon
  }
]

const meta = preview.meta({
  title: 'Navigation/Tabs',
  component: Tabs,
  subcomponents: { 'Tabs.Tab': Tabs.Tab },
  args: {
    tabs: TABS,
    selectedTab: TABS[0],
    setSelectedTab: () => {}
  },
  render: (args) => (
    <Stateful initial={args.selectedTab}>
      {(selectedTab, setSelectedTab) => (
        <Tabs
          {...args}
          selectedTab={selectedTab}
          setSelectedTab={(tab) => setSelectedTab(typeof tab === 'function' ? tab(selectedTab) : tab)}
        >
          {TABS.map((tab) => (
            <Tabs.Tab key={tab.name} tab={tab}>
              {tab.name} content
            </Tabs.Tab>
          ))}
        </Tabs>
      )}
    </Stateful>
  )
})

export const Default = meta.story({
  play: async ({ canvas }) => waitUntilStill(canvas.getByRole('tablist'))
})

export const Main = meta.story({ args: { variant: 'main' } })

/** Without panels, for an app that draws the selected one elsewhere */
export const WithoutPanels = meta.story({
  render: (args) => (
    <Stateful initial={args.selectedTab}>
      {(selectedTab, setSelectedTab) => (
        <Tabs
          {...args}
          selectedTab={selectedTab}
          setSelectedTab={(tab) => setSelectedTab(typeof tab === 'function' ? tab(selectedTab) : tab)}
        />
      )}
    </Stateful>
  ),
  play: async ({ canvas }) => waitUntilStill(canvas.getByRole('tablist'))
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const NAMED_TABS: ReadonlyArray<TabDefinition> = [{ name: 'First' }, { name: 'Second' }, { name: 'Third' }]

const TestTabs = () => {
  const [selectedTab, setSelectedTab] = useState(NAMED_TABS[0])

  return (
    <Tabs tabs={NAMED_TABS} selectedTab={selectedTab} setSelectedTab={setSelectedTab}>
      {NAMED_TABS.map((tab) => (
        <Tabs.Tab key={tab.name} tab={tab}>
          {tab.name} content
        </Tabs.Tab>
      ))}
    </Tabs>
  )
}

const createTabs = (count: number): TabDefinition[] =>
  Array.from({ length: count }, (_, index) => ({
    name: `Tab ${index + 1}`,
    icon: CircleIcon
  }))

type TestTabLinksProps = {
  tabs: TabDefinition[]
  initialTab?: TabDefinition
}

/** The row in a frame whose width the tests change */
const TestTabLinks = ({ tabs, initialTab = tabs[0] }: TestTabLinksProps) => {
  const [selectedTab, setSelectedTab] = useState(initialTab)

  return (
    <TabsContext.Provider
      value={{
        selectedTab,
        setSelectedTab
      }}
    >
      <div data-testid="frame">
        <TabLinks tabs={tabs} />
      </div>
    </TabsContext.Provider>
  )
}

Tests.test('should only put the selected tab in the tab order', async ({ mount }) => {
  const canvas = await mount(<TestTabs />)

  await expect(canvas.getByRole('tab', { name: 'First' })).toHaveAttribute('tabindex', '0')
  await expect(canvas.getByRole('tab', { name: 'Second' })).toHaveAttribute('tabindex', '-1')
})

Tests.test(
  'should select and focus the next and previous tab with the arrow keys, wrapping around',
  async ({ mount, userEvent }) => {
    const canvas = await mount(<TestTabs />)

    await userEvent.click(canvas.getByRole('tab', { name: 'First' }))
    await userEvent.keyboard('{ArrowRight}')

    await expect(canvas.getByRole('tab', { name: 'Second' })).toHaveFocus()
    await expect(canvas.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByText('Second content')).toBeInTheDocument()

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')

    await expect(canvas.getByRole('tab', { name: 'Third' })).toHaveFocus()
    await expect(canvas.getByText('Third content')).toBeInTheDocument()
  }
)

Tests.test('should only render the panel of the selected tab, also when it is nested', async ({ mount, userEvent }) => {
  const [first, second] = NAMED_TABS
  const canvas = await mount(
    <Stateful initial={first}>
      {(selectedTab, setSelectedTab) => (
        <Tabs
          tabs={NAMED_TABS}
          selectedTab={selectedTab}
          setSelectedTab={(tab) => setSelectedTab(typeof tab === 'function' ? tab(selectedTab) : tab)}
        >
          <div>
            <Tabs.Tab tab={second}>Second content</Tabs.Tab>
          </div>
          <Tabs.Tab tab={first}>First content</Tabs.Tab>
        </Tabs>
      )}
    </Stateful>
  )
  await expect(canvas.getByText('First content')).toBeVisible()
  await expect(canvas.queryByText('Second content')).not.toBeInTheDocument()

  await userEvent.click(canvas.getByRole('tab', { name: 'Second' }))

  await expect(canvas.getByText('Second content')).toBeVisible()
  await expect(canvas.queryByText('First content')).not.toBeInTheDocument()
})

Tests.test('should throw a clear error for a panel outside Tabs', async ({ mount }) => {
  const onError = fn()
  await mount(
    <ErrorBoundary fallback={() => <p>Failed</p>} onError={onError}>
      <Tabs.Tab tab={NAMED_TABS[0]}>First content</Tabs.Tab>
    </ErrorBoundary>
  )

  await expect(screen.getByText('Failed')).toBeVisible()
  await expect(onError.mock.calls[0][0]).toHaveProperty('message', 'The parts of Tabs must be used within Tabs')
})

Tests.test('should jump to the first and last tab with Home and End', async ({ mount, userEvent }) => {
  const canvas = await mount(<TestTabs />)

  await userEvent.click(canvas.getByRole('tab', { name: 'First' }))
  await userEvent.keyboard('{End}')

  await expect(canvas.getByRole('tab', { name: 'Third' })).toHaveFocus()

  await userEvent.keyboard('{Home}')

  await expect(canvas.getByRole('tab', { name: 'First' })).toHaveFocus()
})

Tests.test('should tighten a narrow row, and drop the icons of a narrower one', async ({ mount, step }) => {
  const rows = [
    {
      count: 3,
      compactBelow: 36,
      iconlessBelow: 33
    },
    {
      count: 6,
      compactBelow: 36,
      iconlessBelow: 33
    },
    {
      count: 7,
      compactBelow: 42,
      iconlessBelow: 38.5
    }
  ]

  for (const { count, compactBelow, iconlessBelow } of rows) {
    await step(`${count} tabs`, async () => {
      const canvas = await mount(<TestTabLinks tabs={createTabs(count)} />)
      const tab = canvas.getByRole('tab', { name: 'Tab 1' })
      const icon = tab.querySelector('svg')

      const setWidth = (width: string) => {
        canvas.getByTestId('frame').style.width = width
      }

      setWidth(`calc(${compactBelow}rem + 1px)`)
      await expect(tab).toHaveStyle({ paddingLeft: '12px' })
      await expect(icon).toBeVisible()

      setWidth(`${compactBelow}rem`)
      await expect(tab).toHaveStyle({ paddingLeft: '8px' })
      await expect(icon).toBeVisible()

      setWidth(`calc(${iconlessBelow}rem + 1px)`)
      await expect(icon).toBeVisible()

      setWidth(`${iconlessBelow}rem`)
      await expect(icon).not.toBeVisible()
    })
  }
})

Tests.test('should leave other keys to the browser', async ({ mount }) => {
  const canvas = await mount(<TestTabLinks tabs={createTabs(3)} />)
  const tab = canvas.getByRole('tab', { name: 'Tab 1' })

  // fireEvent returns false if the default was prevented
  await expect(await fireEvent.keyDown(tab, { key: 'ArrowDown' })).toBe(true)
  await expect(tab).toHaveAttribute('aria-selected', 'true')
})

Tests.test('should start from the first tab when the selected one is not in the row', async ({ mount }) => {
  const canvas = await mount(<TestTabLinks tabs={createTabs(3)} initialTab={{ name: 'Elsewhere' }} />)
  await expect(canvas.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('tabindex', '0')

  await fireEvent.keyDown(canvas.getByRole('tab', { name: 'Tab 1' }), { key: 'ArrowRight' })

  await expect(canvas.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true')
  await expect(canvas.getByRole('tab', { name: 'Tab 2' })).toHaveFocus()
})

Tests.test('should keep the highlight on the selected tab when the row wraps', async ({ mount }) => {
  const tabs = createTabs(7)
  const canvas = await mount(<TestTabLinks tabs={tabs} initialTab={tabs[6]} />)
  const frame = canvas.getByTestId('frame')
  const selectedTab = canvas.getByRole('tab', { name: 'Tab 7' })
  const highlight = canvas.getByRole('tablist').firstElementChild!

  const expectHighlighted = () =>
    waitFor(async () => {
      const tabRect = selectedTab.getBoundingClientRect()
      const highlightRect = highlight.getBoundingClientRect()

      for (const side of ['top', 'left', 'width', 'height'] as const) {
        await expect(Math.abs(highlightRect[side] - tabRect[side])).toBeLessThan(1)
      }
    })

  frame.style.width = '60rem'
  await expectHighlighted()
  const singleRowTop = selectedTab.offsetTop

  frame.style.width = '15rem'
  await expect(selectedTab.offsetTop).toBeGreaterThan(singleRowTop)
  await expectHighlighted()
})

const NAMES = {
  english: ['First', 'Second', 'Third'],
  german: ['Erster', 'Zweiter', 'Dritter']
}

/** Rebuilds its definitions in every render, with the names of the language */
const TranslatedTabs = ({ language }: { language: keyof typeof NAMES }) => {
  const tabs: TabDefinition[] = NAMES[language].map((name, index) => ({
    id: String(index),
    name
  }))
  const [selectedTab, setSelectedTab] = useState(tabs[0])

  return (
    <Tabs tabs={tabs} selectedTab={selectedTab} setSelectedTab={setSelectedTab}>
      {tabs.map((tab) => (
        <Tabs.Tab key={tab.id} tab={tab}>
          {tab.name} content
        </Tabs.Tab>
      ))}
    </Tabs>
  )
}

Tests.test('should keep the selection when rebuilt definitions have other names', async ({ mount, userEvent }) => {
  const { rerender } = await mountRerenderable(mount, <TranslatedTabs language="english" />)
  const second = screen.getByRole('tab', { name: 'Second' })
  await userEvent.click(second)
  await expect(screen.getByText('Second content')).toBeInTheDocument()

  rerender(<TranslatedTabs language="german" />)

  await expect(screen.getByRole('tab', { name: 'Zweiter' })).toBe(second)
  await expect(second).toHaveAttribute('aria-selected', 'true')
  await expect(second).toHaveAttribute('tabindex', '0')
  await expect(second).toHaveFocus()
  await expect(screen.getByText('Zweiter content')).toBeInTheDocument()

  await userEvent.keyboard('{ArrowRight}')

  await expect(screen.getByRole('tab', { name: 'Dritter' })).toHaveAttribute('aria-selected', 'true')
  await expect(screen.getByText('Dritter content')).toBeInTheDocument()
})

Tests.test('should tell tabs with the same name apart by their ids', async ({ mount, userEvent }) => {
  const tabs: TabDefinition[] = ['a', 'b'].map((id) => ({
    id,
    name: 'Same'
  }))
  const canvas = await mount(<TestTabLinks tabs={tabs} />)
  const [first, second] = canvas.getAllByRole('tab')

  await userEvent.click(second)

  await expect(first).toHaveAttribute('aria-selected', 'false')
  await expect(second).toHaveAttribute('aria-selected', 'true')
})

Tests.test('should not observe the row again for rebuilt definitions', async ({ mount }) => {
  const observe = spyOn(ResizeObserver.prototype, 'observe')
  const { rerender } = await mountRerenderable(mount, <TranslatedTabs language="english" />)
  const tabList = screen.getByRole('tablist')
  const countObserved = () => observe.mock.calls.filter(([element]) => element === tabList).length
  const initialCount = countObserved()
  await expect(initialCount).toBeGreaterThan(0)

  rerender(<TranslatedTabs language="german" />)

  await expect(screen.getByRole('tab', { name: 'Erster' })).toBeInTheDocument()
  await expect(countObserved()).toBe(initialCount)
})
