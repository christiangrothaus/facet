import preview from '../../../.storybook/preview'
import { KeyCap } from './KeyCap'

const meta = preview.meta({
  title: 'Text/KeyCap',
  component: KeyCap,
  args: { children: 'Ctrl' }
})

export const Default = meta.story()

export const Combination = meta.story({
  render: () => (
    <span>
      <KeyCap>Ctrl</KeyCap> + <KeyCap>S</KeyCap>
    </span>
  )
})
