import { KeyboardEvent } from 'react'

/** `menu` and `listbox` hold only `MenuItem`s, which the arrow keys move through; `dialog` holds other controls */
export type PopupRole = 'menu' | 'listbox' | 'dialog'

const ITEMS = '[role^="menuitem"]:not(:disabled), [role="option"]:not(:disabled)'
const SELECTED_ITEM =
  '[role="option"][aria-selected="true"]:not(:disabled), [role="menuitemradio"][aria-checked="true"]:not(:disabled)'
const CONTROLS = 'button:not(:disabled), input:not(:disabled), [tabindex="0"]'

/** The selected item, else the first one, else the first control */
export const getInitialFocus = (popup: HTMLElement | null) =>
  popup?.querySelector<HTMLElement>(SELECTED_ITEM) ??
  popup?.querySelector<HTMLElement>(ITEMS) ??
  popup?.querySelector<HTMLElement>(CONTROLS) ??
  null

const getNextIndex = (key: string, index: number, count: number) => {
  switch (key) {
    case 'ArrowDown':
      return (index + 1) % count
    case 'ArrowUp':
      return (index - 1 + count) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return undefined
  }
}

/** Moves the focus through the items. Does nothing while something else has the focus, e.g. a slider in the popup */
const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(ITEMS))
  const index = items.indexOf(event.target as HTMLElement)
  const nextIndex = index === -1 ? undefined : getNextIndex(event.key, index, items.length)
  if (nextIndex === undefined) return

  event.preventDefault()
  event.stopPropagation()
  items[nextIndex].focus()
}

/** Whether Tab would leave the popup: always for items, and at either end of other controls */
const isLeaving = (event: KeyboardEvent<HTMLElement>, role: PopupRole) => {
  if (role !== 'dialog') return true

  const controls = event.currentTarget.querySelectorAll<HTMLElement>(CONTROLS)
  return event.target === controls[event.shiftKey ? 0 : controls.length - 1]
}

export const handlePopupKeyDown = (event: KeyboardEvent<HTMLElement>, role: PopupRole, close: () => void) => {
  // React's events also come from popups that were opened from this one
  if (!event.currentTarget.contains(event.target as Node)) return

  if (event.key === 'Tab') {
    if (!isLeaving(event, role)) return
    event.preventDefault()
    close()
    return
  }

  // Enter that is still held from opening the popup must not choose its first item
  if (event.key === 'Enter' && event.repeat) {
    event.preventDefault()
    return
  }

  if (role !== 'dialog') moveFocus(event)
}
