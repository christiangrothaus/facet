import { expect, fn } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Toggle',
  component: Input.Toggle,
  args: {
    label: 'Notifications',
    value: true,
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.Toggle {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const On = meta.story()

export const Off = meta.story({ args: { value: false } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should give its name to the button', async ({ mount }) => {
  const canvas = await mount(<Input.Toggle name="notifications" label="Enable" value={false} onChange={fn()} />)

  await expect(canvas.getByRole('button', { name: 'Enable' })).toHaveAttribute('name', 'notifications')
})

Tests.test('should toggle the value when it or its label is clicked', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(<Input.Toggle label="Enable" value={true} onChange={onChange} />)

  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Enable',
      pressed: true
    })
  )
  await userEvent.click(canvas.getByText('Enable'))

  await expect(onChange.mock.calls).toEqual([[false], [false]])
})
