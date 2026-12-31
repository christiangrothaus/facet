import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { ComponentProps, ReactElement, useState } from 'react'
import preview from '../../../../.storybook/preview'
import { mountRerenderable, TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { SUFFIX_WIDTH_VAR } from './NumberInput.styles'
import { Stateful } from '../../../../.storybook/Stateful'
import LabelsProvider from '../../../providers/LabelsProvider'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Number',
  component: Input.Number,
  args: {
    label: 'Copies',
    value: 5,
    min: 0,
    max: 100,
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.Number {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const WithSuffix = meta.story({
  args: {
    label: 'Zoom',
    suffix: '%'
  }
})

export const Decimals = meta.story({
  args: {
    value: 1.5,
    step: 0.1,
    precision: 1
  }
})

export const WithoutStepper = meta.story({ args: { hideStepper: true } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const TEST_ID = 'input'

type NumberInputProps = ComponentProps<typeof Input.Number>

/** Keeps the value, like a form does */
const FormInput = ({ value: initialValue, onChange, ...props }: NumberInputProps) => {
  const [value, setValue] = useState(initialValue)

  const handleChange = (next: number) => {
    onChange(next)
    setValue(next)
  }

  return <Input.Number {...props} data-testid={TEST_ID} value={value} onChange={handleChange} />
}

const getInput = () => screen.getByTestId<HTMLInputElement>(TEST_ID)

const mountInput = async (
  mount: (ui: ReactElement) => Promise<unknown>,
  { value = 0, ...props }: Partial<NumberInputProps> = {}
) => {
  const onChange = fn()
  await mount(<FormInput {...props} value={value} onChange={onChange} />)

  return {
    onChange,
    input: getInput()
  }
}

/** Replaces the text of the field, which then has the focus */
const type = async (input: HTMLInputElement, value: string) => {
  input.focus()
  await fireEvent.change(input, { target: { value } })
}

/** Types like a user does, which reports an unfinished number as bad input */
const insertText = async (text: string) => {
  document.execCommand('insertText', false, text)
  // React renders after the event
  await Promise.resolve()
}

const typeMinusSign = async (input: HTMLInputElement) => {
  input.focus()
  input.select()
  await insertText('-')
}

const step = (direction: 'Increase' | 'Decrease') => fireEvent.click(screen.getByRole('button', { name: direction }))

Tests.test('should not allow e to be entered', async ({ mount, userEvent }) => {
  const onChange = fn()
  await mount(<Input.Number onChange={onChange} data-testid={TEST_ID} max={1} min={0} value={0} />)

  await userEvent.type(getInput(), 'e')

  await expect(onChange).not.toHaveBeenCalled()
  await expect(getInput()).toHaveValue(0)
})

Tests.test('should report what is typed as a number', async ({ mount, step: testStep }) => {
  const rows: Array<[string, number]> = [
    ['12', 12],
    ['-4', -4],
    ['2.75', 2.75],
    ['11', 11]
  ]

  for (const [typed, expected] of rows) {
    await testStep(typed, async () => {
      const { input, onChange } = await mountInput(mount, { value: 5 })

      await type(input, typed)

      await expect(onChange).toHaveBeenCalledTimes(1)
      await expect(onChange).toHaveBeenCalledWith(expected)
      await expect(input).toHaveValue(expected)
    })
  }
})

Tests.test(
  'should limit a value above the maximum or below the minimum once the field is left',
  async ({ mount, step: testStep, userEvent }) => {
    const rows: Array<[string, number]> = [
      ['25', 20],
      ['-3', 2]
    ]

    for (const [typed, expected] of rows) {
      await testStep(typed, async () => {
        const { input, onChange } = await mountInput(mount, {
          value: 5,
          min: 2,
          max: 20
        })

        await type(input, typed)
        await expect(input).toHaveValue(Number(typed))
        await expect(onChange).not.toHaveBeenCalled()

        await userEvent.tab()
        await expect(input).toHaveValue(expected)
        await expect(onChange).toHaveBeenCalledTimes(1)
        await expect(onChange).toHaveBeenCalledWith(expected)
      })
    }
  }
)

Tests.test(
  'should apply the maximum and the minimum themselves right away',
  async ({ mount, step: testStep, userEvent }) => {
    for (const limit of [20, 2]) {
      await testStep(String(limit), async () => {
        const { input, onChange } = await mountInput(mount, {
          value: 5,
          min: 2,
          max: 20
        })

        await type(input, String(limit))
        await expect(onChange).toHaveBeenCalledTimes(1)

        await userEvent.tab()
        await expect(onChange).toHaveBeenCalledTimes(1)
        await expect(onChange).toHaveBeenCalledWith(limit)
      })
    }
  }
)

Tests.test('should allow typing through values that are too small', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 80,
    min: 75,
    max: 125
  })

  for (const text of ['1', '10', '100']) {
    await type(input, text)
    await expect(input).toHaveValue(Number(text))
  }

  await expect(onChange).toHaveBeenCalledTimes(1)
  await expect(onChange).toHaveBeenCalledWith(100)
})

Tests.test('should allow typing 0.5 with a minimum of 0.1', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 1,
    min: 0.1,
    max: 5,
    precision: 1
  })

  await type(input, '0')
  await expect(onChange).not.toHaveBeenCalled()

  await type(input, '0.5')
  await expect(onChange).toHaveBeenCalledWith(0.5)
  await expect(input).toHaveValue(0.5)
})

Tests.test('should limit the value on Enter', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 80,
    min: 75,
    max: 125
  })

  await type(input, '500')
  await userEvent.keyboard('{Enter}')
  await expect(input).toHaveValue(125)

  await userEvent.tab()
  await expect(onChange).toHaveBeenCalledTimes(1)
  await expect(onChange).toHaveBeenCalledWith(125)
})

Tests.test('should limit to a range that ends at 0', async ({ mount, userEvent }) => {
  const { input } = await mountInput(mount, {
    value: -5,
    max: 0
  })

  await type(input, '3')
  await userEvent.tab()

  await expect(input).toHaveValue(0)
})

Tests.test('should count an empty field as 0, and show that after leaving it', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, { value: 5 })

  await type(input, '')
  await expect(input).toHaveValue(null)
  await expect(onChange).toHaveBeenCalledWith(0)

  await userEvent.tab()
  await expect(input).toHaveValue(0)
})

Tests.test('should count an empty field as the minimum if 0 is too small', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 5,
    min: 1
  })

  await type(input, '')
  await expect(onChange).not.toHaveBeenCalled()

  await userEvent.tab()
  await expect(input).toHaveValue(1)
})

Tests.test('should not call back when it is left without typing', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 500,
    max: 20
  })

  await userEvent.tab()
  await expect(input).toHaveFocus()
  await userEvent.tab()
  await expect(input).not.toHaveFocus()

  await expect(onChange).not.toHaveBeenCalled()
})

Tests.test('should follow the value from outside when nothing is typed', async ({ mount }) => {
  const { rerender } = await mountRerenderable(mount, <Input.Number data-testid={TEST_ID} value={5} onChange={fn()} />)

  rerender(<Input.Number data-testid={TEST_ID} value={9} onChange={fn()} />)

  await expect(getInput()).toHaveValue(9)
})

Tests.test('should round to the precision', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, { precision: 2 })

  await type(input, '1.239')
  await expect(onChange).toHaveBeenCalledWith(1.24)

  await userEvent.tab()
  await expect(input).toHaveValue(1.24)
})

Tests.test(
  'should use the callback and the limits from when the value was typed, if the field changes meanwhile',
  async ({ mount, userEvent }) => {
    const onFirstChange = fn()
    const onSecondChange = fn()
    const { rerender } = await mountRerenderable(
      mount,
      <Input.Number data-testid={TEST_ID} name="first" value={5} max={20} precision={1} onChange={onFirstChange} />
    )
    const input = getInput()

    await type(input, '99')
    rerender(<Input.Number data-testid={TEST_ID} name="second" value={7} max={60} onChange={onSecondChange} />)
    await expect(getInput()).toBe(input)
    await expect(input).toHaveValue(7)

    await userEvent.tab()
    await expect(onFirstChange).toHaveBeenCalledTimes(1)
    await expect(onFirstChange).toHaveBeenCalledWith(20)
    await expect(onSecondChange).not.toHaveBeenCalled()
    await expect(input).toHaveValue(7)
  }
)

Tests.test('should keep what was typed when the same field renders again', async ({ mount }) => {
  const createInput = () => <Input.Number data-testid={TEST_ID} name="first" value={5} max={20} onChange={fn()} />
  const { rerender } = await mountRerenderable(mount, createInput())

  await type(getInput(), '99')
  rerender(createInput())

  await expect(getInput()).toHaveValue(99)
})

Tests.test(
  'should apply what was typed once when the field is removed before it is left',
  async ({ mount, step: testStep }) => {
    const rows: Array<[string, number]> = [
      ['99', 20],
      ['12', 12]
    ]

    for (const [typed, expected] of rows) {
      await testStep(typed, async () => {
        const onChange = fn()
        const { unmount } = await mountRerenderable(
          mount,
          <Input.Number data-testid={TEST_ID} value={5} max={20} onChange={onChange} />
        )

        await type(getInput(), typed)
        unmount()

        await expect(onChange.mock.calls).toEqual([[expected]])
      })
    }
  }
)

Tests.test('should not call back again when it is removed after it was left', async ({ mount, userEvent }) => {
  const onChange = fn()
  const { unmount } = await mountRerenderable(
    mount,
    <Input.Number data-testid={TEST_ID} value={5} max={20} onChange={onChange} />
  )

  await type(getInput(), '99')
  await userEvent.tab()
  unmount()

  await expect(onChange).toHaveBeenCalledTimes(1)
})

Tests.test('should step up and down by 1', async ({ mount }) => {
  const { input } = await mountInput(mount, { value: 5 })

  await step('Increase')
  await expect(input).toHaveValue(6)

  await step('Decrease')
  await step('Decrease')
  await expect(input).toHaveValue(4)
})

Tests.test('should use the step, without float noise if there is a precision', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 0.1,
    step: 0.2,
    precision: 1
  })

  await step('Increase')
  await expect(onChange).toHaveBeenLastCalledWith(0.3)

  await step('Decrease')
  await step('Decrease')
  await expect(input).toHaveValue(-0.1)
})

Tests.test('should stop stepping at the minimum and the maximum', async ({ mount }) => {
  const { input } = await mountInput(mount, {
    value: 1,
    min: 0,
    max: 5,
    step: 3
  })

  await step('Decrease')
  await expect(input).toHaveValue(0)

  await step('Increase')
  await step('Increase')
  await expect(input).toHaveValue(5)
})

Tests.test('should replace what was typed with a step', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount, {
    value: 80,
    min: 75
  })

  await type(input, '1')
  await step('Increase')
  await expect(input).toHaveValue(81)

  await userEvent.tab()
  await expect(onChange).toHaveBeenCalledTimes(1)
})

Tests.test('should follow the mouse wheel while focused, without scrolling the page', async ({ mount }) => {
  const { input } = await mountInput(mount, {
    value: 10,
    max: 14,
    step: 2
  })
  input.focus()

  // False when the default action, scrolling, was prevented
  await expect(await fireEvent.wheel(input, { deltaY: 100 })).toBe(false)
  await expect(input).toHaveValue(8)

  for (let notch = 0; notch < 5; notch++) await fireEvent.wheel(input, { deltaY: -100 })
  await expect(input).toHaveValue(14)
  await expect(await fireEvent.wheel(input, { deltaY: -100 })).toBe(false)
})

Tests.test('should let the page scroll while it is not focused', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, { value: 10 })

  await expect(await fireEvent.wheel(input, { deltaY: 100 })).toBe(true)
  input.focus()
  input.blur()
  await expect(await fireEvent.wheel(input, { deltaY: 100 })).toBe(true)

  await expect(onChange).not.toHaveBeenCalled()
})

Tests.test('should ignore zooming and a sideways scroll', async ({ mount, step: testStep }) => {
  const wheels = {
    zooming: {
      deltaY: 100,
      ctrlKey: true
    },
    'a sideways scroll': { deltaX: 100 }
  }

  for (const [name, wheel] of Object.entries(wheels)) {
    await testStep(name, async () => {
      const { input, onChange } = await mountInput(mount, { value: 10 })
      input.focus()

      await expect(await fireEvent.wheel(input, wheel)).toBe(true)
      await expect(onChange).not.toHaveBeenCalled()
    })
  }
})

Tests.test('should keep the focus in the field when a step button is clicked', async ({ mount, userEvent }) => {
  const { input, onChange } = await mountInput(mount)

  await userEvent.click(input)
  await userEvent.click(screen.getByRole('button', { name: 'Increase' }))

  await expect(onChange).toHaveBeenCalledWith(1)
  await expect(input).toHaveFocus()
})

Tests.test('should have no buttons with hideStepper', async ({ mount }) => {
  await mountInput(mount, { hideStepper: true })

  await expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

Tests.test('should show the value again when a lone minus sign is stepped', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, { value: 3 })

  await typeMinusSign(input)
  await expect(input.validity.badInput).toBe(true)
  await expect(onChange).not.toHaveBeenCalled()
  await expect(input).toHaveValue(null)

  await step('Increase')
  await expect(onChange).toHaveBeenCalledWith(4)
  await expect(input).toHaveValue(4)
})

Tests.test(
  'should show the value again after leaving the field with a lone minus sign',
  async ({ mount, userEvent }) => {
    const { input, onChange } = await mountInput(mount, { value: 3 })

    await typeMinusSign(input)
    await expect(input.validity.badInput).toBe(true)
    await userEvent.tab()

    await expect(input).toHaveValue(3)
    await expect(onChange).not.toHaveBeenCalled()
  }
)

Tests.test('should become a negative number with the first digit after a minus sign', async ({ mount }) => {
  const { input, onChange } = await mountInput(mount, { value: 3 })

  await typeMinusSign(input)
  await insertText('7')

  await expect(onChange).toHaveBeenCalledTimes(1)
  await expect(input).toHaveValue(-7)
})

Tests.test('should show 0 for a missing value', async ({ mount }) => {
  await mount(<Input.Number data-testid={TEST_ID} value={undefined as unknown as number} onChange={fn()} />)

  await expect(getInput()).toHaveValue(0)
})

Tests.test('should make room for the suffix, also when its font loads later', async ({ mount }) => {
  await mount(<Input.Number data-testid={TEST_ID} suffix="px" value={5} onChange={fn()} />)
  const suffix = screen.getByText('px')

  const expectRoom = () =>
    waitFor(() => {
      const room = getComputedStyle(getInput()).getPropertyValue(SUFFIX_WIDTH_VAR)

      return expect(room).toBe(`${suffix.getBoundingClientRect().width}px`)
    })

  await expectRoom()
  const initialWidth = suffix.getBoundingClientRect().width
  const initialPadding = parseFloat(getComputedStyle(getInput()).paddingRight)

  suffix.style.fontSize = '2rem'
  await expect(suffix.getBoundingClientRect().width).toBeGreaterThan(initialWidth)
  await expectRoom()
  await expect(parseFloat(getComputedStyle(getInput()).paddingRight)).toBeGreaterThan(initialPadding)
})

Tests.test('should name the step buttons with the translated labels', async ({ mount }) => {
  const labels = {
    increase: 'Erhöhen',
    decrease: 'Verringern'
  }
  const canvas = await mount(
    <LabelsProvider labels={labels}>
      <Input.Number aria-label="Copies" value={1} onChange={fn()} />
    </LabelsProvider>
  )

  await expect(canvas.getByRole('button', { name: 'Erhöhen' })).toBeInTheDocument()
  await expect(canvas.getByRole('button', { name: 'Verringern' })).toBeInTheDocument()
})
