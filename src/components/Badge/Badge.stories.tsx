import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import Badge from './Badge'

const meta = preview.meta({
  title: 'Feedback/Badge',
  component: Badge,
  args: { text: 'New' }
})

export const Default = meta.story()

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should render the provided text', async ({ mount }) => {
  const canvas = await mount(<Badge text="Test Badge" />)

  await expect(canvas.getByText('Test Badge')).toBeInTheDocument()
})
