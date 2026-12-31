import { animate, useMotionValue, useReducedMotionConfig } from 'motion/react'
import { KeyboardEvent, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { TabLink } from './TabLink'
import { StyledTabLinks, TabIndicator, TabLinksContainer } from './TabLinks.styles'
import { getTabId, TabDefinition, useTabsContext } from './tabs-context'

type TabLinksProps = {
  tabs: ReadonlyArray<TabDefinition>
}

export const TabLinks = ({ tabs }: TabLinksProps) => {
  const { variant, selectedTab, setSelectedTab } = useTabsContext()
  const isMainVariant = variant === 'main'
  const tabListRef = useRef<HTMLDivElement>(null)
  const tabIds = tabs.map(getTabId)
  const selectedIndex = tabIds.indexOf(getTabId(selectedTab))
  // Definitions rebuilt with the same ids keep their buttons, so the observer below stays
  const tabsKey = JSON.stringify(tabIds)
  // Keyboard users start from the first tab when the selected tab isn't in this list
  const focusIndex = Math.max(selectedIndex, 0)

  // The indicator is positioned relative to the tab list, so it stays put when the whole row moves on the page
  const indicatorX = useMotionValue(0)
  const indicatorY = useMotionValue(0)
  const indicatorWidth = useMotionValue(0)
  const indicatorHeight = useMotionValue(0)
  const hasPlacedIndicator = useRef(false)
  // animate() on motion values ignores MotionConfig, so the "Reduce Motion" setting has to be checked here
  const shouldReduceMotion = useReducedMotionConfig() ?? false

  const selectedIndexRef = useRef(selectedIndex)
  selectedIndexRef.current = selectedIndex

  // Only the horizontal movement slides; the vertical position and height always update instantly
  const placeIndicator = useCallback(
    (animated: boolean) => {
      const tabButton =
        tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[selectedIndexRef.current]
      if (!tabButton) return

      // Offsets ignore transforms, so the list's initial scale animation doesn't skew them
      indicatorY.jump(tabButton.offsetTop)
      indicatorHeight.jump(tabButton.offsetHeight)

      if (animated) {
        animate(indicatorX, tabButton.offsetLeft)
        animate(indicatorWidth, tabButton.offsetWidth)
      } else {
        indicatorX.jump(tabButton.offsetLeft)
        indicatorWidth.jump(tabButton.offsetWidth)
      }
    },
    [indicatorX, indicatorY, indicatorWidth, indicatorHeight]
  )

  // Slide to a newly selected tab; the first placement jumps there
  useLayoutEffect(() => {
    placeIndicator(hasPlacedIndicator.current && !shouldReduceMotion)
    hasPlacedIndicator.current = true
  }, [placeIndicator, selectedIndex, shouldReduceMotion])

  // When the row or its tabs resize (wrapping, compact breakpoints), follow the selected tab without animating.
  // The observer isn't recreated on selection: observing fires a callback right away, which would cut the slide short.
  useEffect(() => {
    const tabList = tabListRef.current
    if (!tabList || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => placeIndicator(false))
    observer.observe(tabList)
    tabList.querySelectorAll('[role="tab"]').forEach((tabButton) => observer.observe(tabButton))
    return () => observer.disconnect()
  }, [placeIndicator, tabsKey])

  // Arrow keys move between tabs (wrapping around), Home/End jump to the first/last; the new tab is selected right away
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number

    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (focusIndex - 1 + tabs.length) % tabs.length
        break
      case 'ArrowRight':
        nextIndex = (focusIndex + 1) % tabs.length
        break
      case 'Home':
        nextIndex = 0
        break
      case 'End':
        nextIndex = tabs.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    setSelectedTab(tabs[nextIndex])
    tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus()
  }

  return (
    <TabLinksContainer>
      <StyledTabLinks
        ref={tabListRef}
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
        initial={{
          scaleY: isMainVariant ? 1 : 0,
          overflow: 'hidden'
        }}
        animate={{ scaleY: 1 }}
      >
        {selectedIndex !== -1 && (
          <TabIndicator
            $isMainVariant={isMainVariant}
            style={{
              x: indicatorX,
              y: indicatorY,
              width: indicatorWidth,
              height: indicatorHeight
            }}
          />
        )}
        {tabs.map((tab, index) => (
          <TabLink key={tabIds[index]} tab={tab} isTabbable={index === focusIndex} tabCount={tabs.length} />
        ))}
      </StyledTabLinks>
    </TabLinksContainer>
  )
}
