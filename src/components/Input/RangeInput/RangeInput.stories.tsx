import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { ReactElement, useState } from 'react'
import preview from '../../../../.storybook/preview'
import { mountRerenderable, sleep, TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Range',
  component: Input.Range,
  args: {
    label: 'Volume',
    value: 50,
    min: 0,
    max: 100,
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.Range {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const WithSuffix = meta.story({ args: { suffix: '%' } })

export const Steps = meta.story({ args: { step: 25 } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

/** Much longer than the slider's debounce */
const DEBOUNCE_WAIT_MS = 100

type FormRangeProps = {
  initialValue: number
  min?: number
  onChange: (value: number) => void
}

/** Keeps the value, like a form does */
const FormRange = ({ initialValue, min = 0, onChange }: FormRangeProps) => {
  const [value, setValue] = useState(initialValue)

  return (
    <Input.Range
      min={min}
      max={125}
      value={value}
      onChange={(next) => {
        onChange(next)
        setValue(next)
      }}
    />
  )
}

const getSlider = () => screen.getByRole('slider')
const getField = () => screen.getByRole('spinbutton')
const change = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } })

Tests.test('should render a label if provided', async ({ mount }) => {
  const canvas = await mount(<Input.Range label="Test Label" min={0} max={100} onChange={fn()} value={0} />)

  await expect(canvas.getByText('Test Label')).toBeInTheDocument()
})

Tests.test('should not render a label if one is not provided', async ({ mount }) => {
  const canvas = await mount(<Input.Range min={0} max={100} onChange={fn()} value={0} />)

  await expect(canvas.queryByTestId('range-input-label')).not.toBeInTheDocument()
})

Tests.test('should not allow the value to be above the max', async ({ mount, userEvent }) => {
  const onChange = fn()
  await mount(<Input.Range min={0} max={100} onChange={onChange} value={90} />)

  await userEvent.type(getField(), '9')
  await expect(onChange).not.toHaveBeenCalled()

  await userEvent.tab()
  await expect(onChange).toHaveBeenLastCalledWith(100)
})

Tests.test('should round the value to the provided precision', async ({ mount }) => {
  const onChange = fn()
  // The browser rounds the slider to its step, so that has to be finer than the precision
  await mount(<Input.Range min={0} max={100} step={0.0001} precision={2} onChange={onChange} value={0} />)

  await change(getSlider(), '67.2932')

  await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(67.29))
})

Tests.test('should follow the mouse wheel only while the slider is focused', async ({ mount }) => {
  const onChange = fn()
  await mount(<Input.Range min={0} max={100} step={1} precision={2} onChange={onChange} value={12} />)

  await expect(await fireEvent.wheel(getSlider(), { deltaY: -1 })).toBe(true)
  getField().focus()
  await expect(await fireEvent.wheel(getSlider(), { deltaY: -1 })).toBe(true)
  await expect(onChange).not.toHaveBeenCalled()

  getSlider().focus()
  // False when the default action, scrolling, was prevented
  await expect(await fireEvent.wheel(getSlider(), { deltaY: -1 })).toBe(false)
  await expect(onChange).toHaveBeenLastCalledWith(13)

  await expect(await fireEvent.wheel(getSlider(), { deltaY: 1 })).toBe(false)
  await expect(onChange).toHaveBeenLastCalledWith(11)
})

Tests.test('should keep the typed text while the slider follows the valid values', async ({ mount }) => {
  const onChange = fn()
  await mount(<FormRange initialValue={80} min={75} onChange={onChange} />)

  await change(getField(), '1')
  await change(getField(), '10')
  await sleep(DEBOUNCE_WAIT_MS)
  await expect(getField()).toHaveValue(10)
  await expect(getSlider()).toHaveValue('80')

  await change(getField(), '100')
  await sleep(DEBOUNCE_WAIT_MS)
  await expect(getField()).toHaveValue(100)
  await expect(getSlider()).toHaveValue('100')
  await expect(onChange).toHaveBeenCalledTimes(1)
})

Tests.test('should not let a waiting slider value replace a typed one', async ({ mount }) => {
  const onChange = fn()
  await mount(<FormRange initialValue={0} onChange={onChange} />)

  // Both in the same tick, before the slider's value is applied
  await Promise.all([change(getSlider(), '40'), change(getField(), '7')])
  await sleep(DEBOUNCE_WAIT_MS)

  await expect(onChange.mock.calls).toEqual([[7]])
  await expect(getSlider()).toHaveValue('7')
})

Tests.test('should not let earlier typing replace the slider', async ({ mount, userEvent }) => {
  await mount(<FormRange initialValue={80} min={75} onChange={fn()} />)

  getField().focus()
  await change(getField(), '5')
  await userEvent.tab()
  await expect(getField()).toHaveValue(75)

  await change(getSlider(), '110')
  await sleep(DEBOUNCE_WAIT_MS)
  await expect(getField()).toHaveValue(110)
  await expect(getSlider()).toHaveValue('110')
})

Tests.test('should apply the last slider value when it is removed', async ({ mount }) => {
  const onChange = fn()
  const { unmount } = await mountRerenderable(mount, <FormRange initialValue={0} onChange={onChange} />)

  // In the same tick, before the slider's value is applied
  const sliderChange = change(getSlider(), '40')
  unmount()
  await sliderChange
  await expect(onChange.mock.calls).toEqual([[40]])

  await sleep(DEBOUNCE_WAIT_MS)
  await expect(onChange).toHaveBeenCalledTimes(1)
})

Tests.test('should give the last slider value to the callback it was made for', async ({ mount }) => {
  const onFirstChange = fn()
  const onSecondChange = fn()
  const createRange = (onChange: (value: number) => void): ReactElement => (
    <Input.Range min={0} max={100} value={0} onChange={onChange} />
  )
  const { rerender } = await mountRerenderable(mount, createRange(onFirstChange))

  // In the same tick, before the slider's value is applied
  const sliderChange = change(getSlider(), '40')
  rerender(createRange(onSecondChange))
  await sliderChange
  await sleep(DEBOUNCE_WAIT_MS)

  await expect(onFirstChange).toHaveBeenCalledWith(40)
  await expect(onSecondChange).not.toHaveBeenCalled()
})
