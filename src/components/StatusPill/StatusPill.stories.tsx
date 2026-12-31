import preview from '../../../.storybook/preview'
import { StatusPill } from './StatusPill'

const meta = preview.meta({
  title: 'Feedback/StatusPill',
  component: StatusPill,
  args: {
    tone: 'success',
    children: 'Connected'
  }
})

export const Success = meta.story()

export const Warning = meta.story({
  args: {
    tone: 'warning',
    children: 'Update Needed'
  }
})

export const Danger = meta.story({
  args: {
    tone: 'danger',
    children: 'Disconnected'
  }
})

export const Neutral = meta.story({
  args: {
    tone: 'neutral',
    children: 'Off'
  }
})

export const Pending = meta.story({
  args: {
    tone: 'neutral',
    pending: true,
    children: 'Checking'
  }
})
