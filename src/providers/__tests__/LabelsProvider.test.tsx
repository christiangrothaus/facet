import { renderHook } from '@testing-library/react'
import { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import LabelsProvider, { DEFAULT_UI_LABELS, UiLabels, useLabels } from '../LabelsProvider'

const renderLabels = (labels: Partial<UiLabels>) =>
  renderHook(() => useLabels(), {
    wrapper: ({ children }: { children: ReactNode }) => <LabelsProvider labels={labels}>{children}</LabelsProvider>
  })

describe('LabelsProvider', () => {
  it('should default to English without a provider', () => {
    const { result } = renderHook(() => useLabels())

    expect(result.current).toBe(DEFAULT_UI_LABELS)
    expect(result.current.close).toBe('Close')
  })

  it('should keep the defaults of labels that are left out or undefined', () => {
    const { result } = renderLabels({
      close: 'Schließen',
      increase: undefined
    })

    expect(result.current).toEqual({
      ...DEFAULT_UI_LABELS,
      close: 'Schließen'
    })
  })

  it('should replace labels with values', () => {
    const { result } = renderLabels({ stars: (count) => `${count} Sterne` })

    expect(result.current.stars(3)).toBe('3 Sterne')
  })

  it('should keep the same labels between renders', () => {
    const { result, rerender } = renderLabels({ close: 'Schließen' })
    const first = result.current

    rerender()

    expect(result.current).toBe(first)
  })

  it('should count in English', () => {
    expect(DEFAULT_UI_LABELS.stars(1)).toBe('1 star')
    expect(DEFAULT_UI_LABELS.stars(2)).toBe('2 stars')
    expect(DEFAULT_UI_LABELS.moreNotifications(1)).toBe('1 more notification')
    expect(DEFAULT_UI_LABELS.moreNotifications(2)).toBe('2 more notifications')
  })
})
