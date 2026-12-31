import { expect, fn, screen, waitFor } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Select',
  component: Input.Select,
  args: {
    label: 'Language',
    name: 'language',
    value: 'en',
    options: [
      {
        value: 'en',
        label: 'English'
      },
      {
        value: 'de',
        label: 'German'
      },
      {
        value: 'fr',
        label: 'French'
      }
    ],
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={String(value)} initial={value}>
      {(current, setCurrent) => <Input.Select {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const OPTIONS = [
  {
    value: 'a',
    label: 'Alpha'
  },
  {
    value: 'b',
    label: 'Beta'
  }
]

Tests.test('should show the selected option and select another from the shared menu', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(<Input.Select name="test" value="a" options={OPTIONS} onChange={onChange} />)

  await userEvent.click(canvas.getByRole('button', { name: 'Alpha' }))
  await userEvent.click(screen.getByRole('option', { name: 'Beta' }))

  await expect(onChange).toHaveBeenCalledWith('b')
  await waitFor(() => expect(screen.queryByRole('option', { name: 'Beta' })).not.toBeInTheDocument())
})

Tests.test('should be announced as a listbox with its selected option', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(<Input.Select label="Mode" name="mode" value="b" options={OPTIONS} onChange={onChange} />)
  const trigger = canvas.getByRole('button', { name: 'Mode Beta' })
  trigger.focus()

  await userEvent.keyboard('{Enter}')

  await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
  await expect(screen.getByRole('listbox', { name: 'Mode' })).toBeInTheDocument()
  const selected = screen.getByRole('option', { name: 'Beta' })
  await waitFor(() => expect(selected).toHaveFocus())
  await expect(selected).toHaveAttribute('aria-selected', 'true')
  await expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'false')

  await userEvent.keyboard('{ArrowUp}{Enter}')

  await expect(onChange).toHaveBeenCalledWith('a')
  await expect(trigger).toHaveFocus()
})

Tests.test('should work without a name', async ({ mount }) => {
  const canvas = await mount(<Input.Select label="Mode" value="a" options={OPTIONS} onChange={fn()} />)

  await expect(canvas.getByRole('button', { name: 'Mode Alpha' })).not.toHaveAttribute('name')
})

Tests.test('should keep its height while nothing is selected', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(
    <>
      <Input.Select aria-label="Empty" options={OPTIONS} onChange={onChange} />
      <Input.Select aria-label="Chosen" value="a" options={OPTIONS} onChange={onChange} />
    </>
  )
  const empty = canvas.getByRole('button', { name: 'Empty' })

  await expect(empty.offsetHeight).toBe(canvas.getByRole('button', { name: 'Chosen Alpha' }).offsetHeight)

  await userEvent.click(empty)
  await userEvent.click(screen.getByRole('option', { name: 'Beta' }))

  await expect(onChange).toHaveBeenCalledWith('b')
})
