import { describe, expect, it } from 'vitest'
import { ReactNode } from 'react'
import { isIconOnly } from '../is-icon-only'

const Icon = () => <svg />

const Label = ({ children }: { children: ReactNode }) => <span>{children}</span>

describe('isIconOnly', () => {
  it.each<[string, ReactNode]>([
    ['an icon', <Icon key="icon" />],
    ['an icon next to false', [<Icon key="icon" />, false]],
    ['an icon next to blank text', [<Icon key="icon" />, ' ']],
    [
      'an icon in a fragment',
      <>
        <Icon />
      </>
    ],
    [
      'an icon in an element',
      <span key="content">
        <Icon />
      </span>
    ]
  ])('should be true for %s', (_, children) => {
    expect(isIconOnly(children)).toBe(true)
  })

  it.each<[string, ReactNode]>([
    ['nothing', undefined],
    ['false', false],
    ['an empty fragment', <></>],
    ['text', 'Save'],
    ['the number 0', 0],
    ['text in an element', <span key="content">Options</span>],
    ['an icon next to text', [<Icon key="icon" />, 'Add']],
    ['an icon next to a number', [<Icon key="icon" />, 3]],
    [
      'an icon and text in a fragment',
      <>
        <Icon />
        Add
      </>
    ],
    [
      'an icon and a label component',
      <>
        <Icon />
        <Label>Create</Label>
      </>
    ],
    [
      'deeply nested text',
      <span key="content">
        <Icon />
        {[<Label key="label">{['Create']}</Label>]}
      </span>
    ]
  ])('should be false for %s', (_, children) => {
    expect(isIconOnly(children)).toBe(false)
  })
})
