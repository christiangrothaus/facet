import { expect, fireEvent, fn } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.RadioGroup',
  component: Input.RadioGroup,
  subcomponents: { 'Input.Radio': Input.Radio },
  args: {
    name: 'size',
    'aria-label': 'Size',
    value: 'medium',
    onChange: () => {},
    children: (
      <>
        <Input.Radio value="small" label="Small" />
        <Input.Radio value="medium" label="Medium" />
        <Input.Radio value="large" label="Large" tooltip="Takes up more space" />
      </>
    )
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.RadioGroup {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const WithLabel = meta.story({
  args: {
    label: 'Size',
    'aria-label': undefined
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const createRadioGroup = (value: string, onChange: (value: string) => void) => (
  <Input.RadioGroup value={value} name="test" onChange={onChange}>
    <Input.Radio value="option1" label="Option 1" />
    <Input.Radio value="option2" label="Option 2" />
  </Input.RadioGroup>
)

Tests.test('should call onChange when the value changes', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(createRadioGroup('option2', onChange))

  await userEvent.click(canvas.getAllByRole('radio')[0])

  await expect(onChange).toHaveBeenCalledWith('option1')
})

Tests.test('should select the next radio with the arrow keys', async ({ mount }) => {
  const onChange = fn()
  const canvas = await mount(createRadioGroup('option1', onChange))

  await fireEvent.keyDown(canvas.getByRole('radio', { name: 'Option 1' }), { key: 'ArrowRight' })

  await expect(onChange).toHaveBeenCalledWith('option2')
})

Tests.test('should only make the checked radio tabbable', async ({ mount }) => {
  const canvas = await mount(createRadioGroup('option2', fn()))

  await expect(canvas.getByRole('radio', { name: 'Option 1' })).toHaveAttribute('tabindex', '-1')
  await expect(canvas.getByRole('radio', { name: 'Option 2' })).toHaveAttribute('tabindex', '0')
})

Tests.test('should make the first radio tabbable when none is checked', async ({ mount }) => {
  const canvas = await mount(createRadioGroup('unknown', fn()))

  await expect(canvas.getByRole('radio', { name: 'Option 1' })).toHaveAttribute('tabindex', '0')
  await expect(canvas.getByRole('radio', { name: 'Option 2' })).toHaveAttribute('tabindex', '-1')
})

Tests.test('should show its label above the radios, which keep their own names', async ({ mount }) => {
  const canvas = await mount(
    <Input.RadioGroup label="Size" name="size" value="small" onChange={fn()}>
      <Input.Radio value="small" label="Small" />
      <Input.Radio value="large" label="Large" />
    </Input.RadioGroup>
  )
  const small = canvas.getByRole('radio', { name: 'Small' }).getBoundingClientRect()
  const large = canvas.getByRole('radio', { name: 'Large' }).getBoundingClientRect()

  await expect(canvas.getByRole('radiogroup', { name: 'Size' })).toBeInTheDocument()
  await expect(canvas.getByText('Size').getBoundingClientRect().bottom).toBeLessThanOrEqual(small.top)
  await expect(large.top).toBe(small.top)
})

Tests.test('should give its name to the form field of each radio', async ({ mount, canvasElement }) => {
  await mount(createRadioGroup('option1', fn()))

  await expect(canvasElement.querySelectorAll('input[name="test"]')).toHaveLength(2)
})
