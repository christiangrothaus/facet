import { fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TextButton } from './TextButton'

const meta = preview.meta({
  title: 'Actions/TextButton',
  component: TextButton,
  args: {
    children: 'Reset',
    onClick: fn()
  }
})

export const Default = meta.story()
