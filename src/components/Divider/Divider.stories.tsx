import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import Divider from './Divider'

const meta = preview.meta({
  title: 'Layout/Divider',
  component: Divider
})

export const Default = meta.story()

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should have a height of 1px', async ({ mount }) => {
  const canvas = await mount(<Divider data-testid="divider" />)

  await expect(canvas.getByTestId('divider')).toHaveStyle({
    minHeight: '1px',
    maxHeight: '1px'
  })
  await expect(canvas.getByTestId('divider').offsetHeight).toBe(1)
})
