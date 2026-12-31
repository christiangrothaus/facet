import { expect, fireEvent, fn } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Checkbox',
  component: Input.Checkbox,
  args: {
    label: 'Send Reports',
    value: true,
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.Checkbox {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Checked = meta.story()

export const Unchecked = meta.story({ args: { value: false } })

export const WithTooltip = meta.story({ args: { tooltip: 'Reports are anonymous' } })

export const Disabled = meta.story({ args: { disabled: true } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should expose its state as a labelled checkbox', async ({ mount }) => {
  const canvas = await mount(<Input.Checkbox label="Enable" value={true} onChange={fn()} />)

  await expect(canvas.getByRole('checkbox', { name: 'Enable' })).toHaveAttribute('aria-checked', 'true')
})

Tests.test('should toggle the value when clicked', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(<Input.Checkbox label="Enable" value={false} onChange={onChange} />)

  await userEvent.click(canvas.getByRole('checkbox', { name: 'Enable' }))

  await expect(onChange).toHaveBeenCalledWith(true)
})

Tests.test('should not change when disabled', async ({ mount }) => {
  const onChange = fn()
  const canvas = await mount(<Input.Checkbox label="Enable" value={false} disabled onChange={onChange} />)

  await fireEvent.click(canvas.getByRole('checkbox', { name: 'Enable' }))

  await expect(onChange).not.toHaveBeenCalled()
})

Tests.test('should name the icon that shows its tooltip', async ({ mount }) => {
  const canvas = await mount(
    <Input.Checkbox label="Enable" tooltip="Reports are anonymous" value={false} onChange={fn()} />
  )

  await expect(canvas.getByRole('img', { name: 'Reports are anonymous' })).toBeVisible()
  await expect(canvas.getByRole('checkbox', { name: 'Enable' })).toBeVisible()
})

Tests.test('should give its name to the button', async ({ mount }) => {
  const canvas = await mount(<Input.Checkbox name="reports" label="Enable" value={false} onChange={fn()} />)

  await expect(canvas.getByRole('checkbox', { name: 'Enable' })).toHaveAttribute('name', 'reports')
})
