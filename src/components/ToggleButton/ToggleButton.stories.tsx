import { BoldIcon } from 'lucide-react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { createRef } from 'react'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import { TOOLTIP_OFFSET_PX } from '../../constants/tooltip'
import Tooltip from '../Tooltip'
import { Stateful } from '../../../.storybook/Stateful'
import ToggleButton from './ToggleButton'

const meta = preview.meta({
  title: 'Actions/ToggleButton',
  component: ToggleButton,
  args: {
    isPressed: false,
    children: 'Snap to Grid'
  },
  render: ({ isPressed, ...args }) => (
    <Stateful key={String(isPressed)} initial={isPressed}>
      {(value, setValue) => <ToggleButton {...args} isPressed={value} onClick={() => setValue(!value)} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const Pressed = meta.story({ args: { isPressed: true } })

export const IconOnly = meta.story({
  args: {
    'aria-label': 'Bold',
    children: <BoldIcon size={16} />
  }
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should tell whether it is pressed', async ({ mount }) => {
  const canvas = await mount(
    <>
      <ToggleButton isPressed>On</ToggleButton>
      <ToggleButton isPressed={false}>Off</ToggleButton>
    </>
  )

  await expect(canvas.getByRole('button', { name: 'On' })).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas.getByRole('button', { name: 'Off' })).toHaveAttribute('aria-pressed', 'false')
})

Tests.test('should pass its props on to the button', async ({ mount, userEvent }) => {
  const onClick = fn()
  const canvas = await mount(
    <ToggleButton isPressed={false} aria-label="Bold" name="format" onClick={onClick}>
      <BoldIcon size={16} />
    </ToggleButton>
  )

  const button = canvas.getByRole('button', { name: 'Bold' })
  await userEvent.click(button)

  await expect(button).toHaveAttribute('name', 'format')
  await expect(onClick).toHaveBeenCalledTimes(1)
})

Tests.test('should forward its ref, so that a tooltip is placed next to it', async ({ mount, userEvent }) => {
  const ref = createRef<HTMLButtonElement>()
  const canvas = await mount(
    <div style={{ padding: '10rem' }}>
      <Tooltip content="Makes text bold" placement="bottom">
        <ToggleButton ref={ref} isPressed={false}>
          Bold
        </ToggleButton>
      </Tooltip>
    </div>
  )
  const button = canvas.getByRole('button', { name: 'Bold' })
  await expect(ref.current).toBe(button)

  await userEvent.tab()
  const tooltip = await screen.findByRole('tooltip')

  await waitFor(() => {
    const gap = tooltip.getBoundingClientRect().top - button.getBoundingClientRect().bottom

    return expect(Math.abs(gap - TOOLTIP_OFFSET_PX)).toBeLessThan(1)
  })
})
