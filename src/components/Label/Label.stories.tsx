import preview from '../../../.storybook/preview'
import Label from './Label'

const meta = preview.meta({
  title: 'Text/Label',
  component: Label,
  args: { children: 'Name' }
})

export const Default = meta.story()
