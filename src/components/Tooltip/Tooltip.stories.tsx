import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { createRef } from 'react'
import { OverlayFrame } from '../../../.storybook/OverlayFrame'
import preview from '../../../.storybook/preview'
import { TOOLTIP_OPEN_DELAY_MS } from '../../constants/tooltip'
import { sleep, TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import Button from '../Button'
import Tooltip from './Tooltip'

const meta = preview.meta({
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: {
    content: 'Shows on hover and focus',
    children: <Button variant="secondary">Hover Me</Button>
  }
})

export const Default = meta.story()

export const Bottom = meta.story({ args: { placement: 'bottom' } })

export const Disabled = meta.story({ args: { disabled: true } })

export const Open = Default.extend({
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <OverlayFrame height="10rem">
        <Story />
      </OverlayFrame>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover Me' }))
    const tooltip = await screen.findByRole('tooltip')
    await waitUntilStill(tooltip.firstElementChild as HTMLElement)
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const example = (
  <Tooltip content="Test Tooltip">
    <button type="button">Trigger</button>
  </Tooltip>
)

Tests.test('should only show the tooltip after the hover delay', async ({ mount, userEvent }) => {
  const canvas = await mount(example)

  const hoveredAt = performance.now()
  await userEvent.hover(canvas.getByRole('button'))
  const tooltip = await screen.findByRole('tooltip')

  await expect(performance.now() - hoveredAt).toBeGreaterThanOrEqual(TOOLTIP_OPEN_DELAY_MS - 1)
  await expect(tooltip).toHaveTextContent('Test Tooltip')
})

Tests.test('should hide the tooltip on mouse leave', async ({ mount, userEvent }) => {
  const canvas = await mount(example)
  const trigger = canvas.getByRole('button')

  await userEvent.hover(trigger)
  await waitFor(() => expect(trigger).toHaveAttribute('aria-describedby'))

  await userEvent.unhover(trigger)

  await waitFor(() => expect(trigger).not.toHaveAttribute('aria-describedby'))
  await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
})

Tests.test('should show the tooltip on focus and hide it on escape', async ({ mount, userEvent }) => {
  const canvas = await mount(example)
  const trigger = canvas.getByRole('button')

  await userEvent.tab()

  await expect(await screen.findByRole('tooltip')).toHaveTextContent('Test Tooltip')
  await expect(trigger).toHaveAttribute('aria-describedby')

  await fireEvent.keyDown(document.body, { key: 'Escape' })

  await expect(trigger).not.toHaveAttribute('aria-describedby')
})

Tests.test('should keep the child props and ref working', async ({ mount, userEvent }) => {
  const onClick = fn()
  const ref = createRef<HTMLButtonElement>()
  const canvas = await mount(
    <Tooltip content="Test Tooltip">
      <button type="button" ref={ref} onClick={onClick}>
        Trigger
      </button>
    </Tooltip>
  )

  await userEvent.click(canvas.getByRole('button'))

  await expect(onClick).toHaveBeenCalled()
  await expect(ref.current).toBe(canvas.getByRole('button'))
})

Tests.test('should not show a tooltip without content', async ({ mount, userEvent }) => {
  const canvas = await mount(
    <Tooltip content="">
      <button type="button">Trigger</button>
    </Tooltip>
  )

  await userEvent.hover(canvas.getByRole('button'))
  await sleep(TOOLTIP_OPEN_DELAY_MS + 100)

  await expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
})
