import { SearchIcon } from 'lucide-react'
import { createRef } from 'react'
import { expect, fn } from 'storybook/test'
import styled from 'styled-components'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.Text',
  component: Input.Text,
  args: {
    label: 'Name',
    value: 'Untitled',
    onChange: () => {}
  },
  render: ({ value, readOnly, onChange, ...args }) => (
    <Stateful key={value} initial={value}>
      {(current, setCurrent) => <Input.Text {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const Placeholder = meta.story({
  args: {
    value: '',
    placeholder: 'Enter a name'
  }
})

export const WithPrepend = meta.story({
  args: {
    label: undefined,
    'aria-label': 'Search',
    value: '',
    placeholder: 'Search',
    prepend: <SearchIcon size={16} />
  }
})

export const Invalid = meta.story({ args: { 'aria-invalid': true } })

export const ReadOnly = meta.story({
  render: ({ label, value }) => <Input.Text label={label} value={value} readOnly />
})

const WideTextInput = styled(Input.Text)`
  width: 300px;
`

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should render a label if provided', async ({ mount }) => {
  const canvas = await mount(<Input.Text label="Test Label" value="value" readOnly />)

  await expect(canvas.getByTestId('text-input-label')).toBeInTheDocument()
})

Tests.test('should not render a label if none provided', async ({ mount }) => {
  const canvas = await mount(<Input.Text value="value" readOnly />)

  await expect(canvas.queryByTestId('text-input-label')).not.toBeInTheDocument()
})

Tests.test('should take styles and a ref', async ({ mount }) => {
  const ref = createRef<HTMLInputElement>()
  const canvas = await mount(<WideTextInput ref={ref} aria-label="Name" value="value" onChange={fn()} />)
  const field = canvas.getByRole('textbox', { name: 'Name' })

  await expect(ref.current).toBe(field)
  await expect(field.getBoundingClientRect().width).toBe(300)
})
