import preview from '../../../.storybook/preview'
import { InlineMessage } from './InlineMessage'

const meta = preview.meta({
  title: 'Feedback/InlineMessage',
  component: InlineMessage,
  args: { children: 'Enter a number between 1 and 100.' }
})

export const Danger = meta.story()

export const Warning = meta.story({
  args: {
    tone: 'warning',
    children: 'This key is already in use.'
  }
})

export const SingleLine = meta.story({
  args: {
    singleLine: true,
    children: 'A long message that is cut off, with the full text shown on hover.'
  },
  decorators: [
    (Story) => (
      <div style={{ width: '14rem' }}>
        <Story />
      </div>
    )
  ]
})
