import { InfoIcon, LifeBuoyIcon, TriangleAlertIcon } from 'lucide-react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import { Notice } from './Notice'

const meta = preview.meta({
  title: 'Feedback/Notice',
  component: Notice,
  args: {
    icon: <TriangleAlertIcon size={16} />,
    children: 'Changes are paused while you are offline.'
  }
})

export const Warning = meta.story()

export const Danger = meta.story({
  args: {
    variant: 'danger',
    children: 'This file is damaged.'
  }
})

export const Accent = meta.story({
  args: {
    variant: 'accent',
    icon: <InfoIcon size={16} />,
    children: 'A new version is ready.'
  }
})

export const WithHeading = meta.story({
  args: {
    variant: 'accent',
    icon: <LifeBuoyIcon size={14} />,
    heading: 'Need Help?',
    children: 'Check your connection, then try again.'
  }
})

export const SingleLine = meta.story({
  args: {
    singleLine: true,
    title: 'Changes are paused while you are offline.'
  },
  decorators: [
    (Story) => (
      <div style={{ width: '14rem' }}>
        <Story />
      </div>
    )
  ]
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should render its content as a note', async ({ mount }) => {
  const canvas = await mount(<Notice>Changes are paused</Notice>)

  await expect(canvas.getByRole('note')).toHaveTextContent('Changes are paused')
})

Tests.test('should keep the full text on hover when it is a single line', async ({ mount }) => {
  const canvas = await mount(
    <Notice singleLine title="Changes are paused while you are offline">
      Changes are paused while you are offline
    </Notice>
  )

  await expect(canvas.getByRole('note')).toHaveAttribute('title', 'Changes are paused while you are offline')
})

Tests.test('should show a heading above its content', async ({ mount }) => {
  const canvas = await mount(<Notice heading="Need help?">Press F1</Notice>)

  await expect(canvas.getByRole('note')).toHaveTextContent('Need help?Press F1')
  await expect(canvas.getByText('Need help?')).toBeInTheDocument()
})
