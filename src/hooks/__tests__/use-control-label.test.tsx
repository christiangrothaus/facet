import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '../../test-utils'
import Input from '../../components/Input'
import { Section } from '../../components/Section'

const OPTIONS = [
  {
    value: 'a',
    label: 'Alpha'
  }
]

type Naming = {
  label?: string
  'aria-label'?: string
}

const onChange = vi.fn()

const INPUTS = {
  checkbox: (naming: Naming) => <Input.Checkbox {...naming} name="input" value={false} onChange={onChange} />,
  toggle: (naming: Naming) => <Input.Toggle {...naming} value={false} onChange={onChange} />,
  text: (naming: Naming) => <Input.Text {...naming} name="input" value="" onChange={onChange} />,
  number: (naming: Naming) => <Input.Number {...naming} name="input" value={1} onChange={onChange} />,
  range: (naming: Naming) => <Input.Range {...naming} name="input" value={1} min={0} max={9} onChange={onChange} />,
  color: (naming: Naming) => <Input.Color {...naming} name="input" value="#ff0000" onChange={onChange} />,
  select: (naming: Naming) => <Input.Select {...naming} name="input" value="a" options={OPTIONS} onChange={onChange} />,
  'radio group': (naming: Naming) => (
    <Input.RadioGroup {...naming} name="input" value="a" onChange={onChange}>
      <Input.Radio value="a" label="Alpha" />
    </Input.RadioGroup>
  ),
  'star rating': (naming: Naming) => <Input.StarRating {...naming} name="input" value={1} max={5} onChange={onChange} />
}

/** The controls that carry the name, and the name with the value where the control shows one */
const CASES = [
  ['checkbox', ['checkbox'], 'Size'],
  ['toggle', ['button'], 'Size'],
  ['text', ['textbox'], 'Size'],
  ['number', ['spinbutton'], 'Size'],
  ['range', ['slider', 'spinbutton'], 'Size'],
  ['color', ['button'], /^Size:? #FF0000$/],
  ['select', ['button'], 'Size Alpha'],
  ['radio group', ['radiogroup'], 'Size'],
  ['star rating', ['radiogroup'], 'Size']
] as const

describe('accessible names of inputs', () => {
  beforeEach(() => {
    const root = document.createElement('div')
    root.id = 'root'
    document.body.appendChild(root)
  })

  afterEach(() => {
    document.getElementById('root')?.remove()
  })

  describe.each(CASES)('%s', (input, roles, name) => {
    const expectNamed = () => {
      for (const role of roles) expect(screen.getByRole(role, { name })).toBeInTheDocument()
    }

    it('should be named by its label', () => {
      render(INPUTS[input]({ label: 'Size' }))

      expectNamed()
    })

    it('should be named by its aria-label', () => {
      render(INPUTS[input]({ 'aria-label': 'Size' }))

      expectNamed()
    })

    it('should prefer its aria-label over its label', () => {
      render(
        INPUTS[input]({
          label: 'Other',
          'aria-label': 'Size'
        })
      )

      expectNamed()
    })

    it('should be named by the title of its section row', () => {
      render(<Section.Row title="Size">{INPUTS[input]({})}</Section.Row>)

      expectNamed()
    })
  })

  it.each(CASES.filter(([input]) => input !== 'color'))(
    'should describe a %s with the description of its row',
    (input, [role], name) => {
      render(
        <Section.Row title="Size" description="How large it is.">
          {INPUTS[input]({})}
        </Section.Row>
      )

      expect(screen.getByRole(role, { name })).toHaveAccessibleDescription('How large it is.')
    }
  )

  it.each([
    ['radio group', 'Alpha'],
    ['star rating', '1 star']
  ] as const)('should leave the names of the options of a %s in a row', (input, option) => {
    render(
      <Section.Row title="Size" description="How large it is.">
        {INPUTS[input]({})}
      </Section.Row>
    )

    expect(screen.getByRole('radio', { name: option })).not.toHaveAccessibleDescription()
  })

  it('should give two inputs with the same label ids of their own', async () => {
    const onSecondChange = vi.fn()
    render(
      <>
        {INPUTS.checkbox({ label: 'Size' })}
        <Input.Checkbox label="Size" name="input" value={false} onChange={onSecondChange} />
      </>
    )

    await userEvent.setup().click(screen.getAllByText('Size')[1])

    expect(onChange).not.toHaveBeenCalled()
    expect(onSecondChange).toHaveBeenCalledTimes(1)
  })
})

describe('clicking a label', () => {
  const user = userEvent.setup()

  it.each(['checkbox', 'toggle'] as const)('should activate a %s once', async (input) => {
    render(INPUTS[input]({ label: 'Size' }))

    await user.click(screen.getByText('Size'))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toBe(true)
  })

  it.each(['checkbox', 'toggle'] as const)('should activate a %s once from the title of its row', async (input) => {
    render(<Section.Row title="Size">{INPUTS[input]({})}</Section.Row>)

    await user.click(screen.getByText('Size'))

    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('should select a radio option once', async () => {
    const Example = () => {
      const [value, setValue] = useState('a')

      return (
        <Section.Row title="Mode">
          <Input.RadioGroup
            name="mode"
            value={value}
            onChange={(next: string) => {
              onChange(next)
              setValue(next)
            }}
          >
            <Input.Radio value="a" label="Alpha" />
            <Input.Radio value="b" label="Beta" />
          </Input.RadioGroup>
        </Section.Row>
      )
    }
    render(<Example />)
    expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()

    await user.click(screen.getByText('Beta'))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked()
  })

  it.each([
    ['range', 'slider'],
    ['number', 'spinbutton']
  ] as const)('should focus a %s without changing it', async (input, role) => {
    render(INPUTS[input]({ label: 'Size' }))

    await user.click(screen.getByText('Size'))

    expect(screen.getByRole(role)).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
  })

  it.each(['color', 'select'] as const)('should not open the popup of a %s', (input) => {
    render(<Section.Row title="Size">{INPUTS[input]({})}</Section.Row>)

    fireEvent.click(screen.getByText('Size'))

    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('a section row with several controls', () => {
  it('should name the group and leave the names of the controls', () => {
    render(
      <Section.Row title="Sides" description="Which are drawn." isGroup>
        {INPUTS.checkbox({ label: 'Top' })}
        {INPUTS.toggle({ 'aria-label': 'Left' })}
      </Section.Row>
    )

    expect(screen.getByRole('group', { name: 'Sides' })).toHaveAccessibleDescription('Which are drawn.')
    expect(screen.getByRole('checkbox', { name: 'Top' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Left' })).toBeInTheDocument()
  })
})
