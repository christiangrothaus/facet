import { Volume2Icon } from 'lucide-react'
import { expect, fn } from 'storybook/test'
import styled from 'styled-components'
import preview from '../../../.storybook/preview'
import { mountRerenderable, TEST_PARAMETERS } from '../../../.storybook/test-utils'
import Button from '../Button'
import Input from '../Input'
import { Stateful } from '../../../.storybook/Stateful'
import { section } from '../../styles'
import { Section } from './Section'
import { SectionSearchResults } from './SectionSearch'

const meta = preview.meta({
  title: 'Layout/Section',
  component: Section,
  subcomponents: {
    'Section.Row': Section.Row,
    'Section.RowGroup': Section.RowGroup,
    'Section.RowTitle': Section.RowTitle,
    'Section.Rows': Section.Rows,
    'Section.Body': Section.Body,
    SectionSearchResults
  },
  args: {
    title: 'Sound',
    icon: <Volume2Icon size={16} />
  }
})

const SectionStyledButton = styled.button`
  ${section}
`

const rows = (
  <Section.RowGroup>
    <Section.Row title="Sound Effects" description="Plays a sound for each notification.">
      <Stateful initial>{(value, setValue) => <Input.Toggle value={value} onChange={setValue} />}</Stateful>
    </Section.Row>
    <Section.Row title="Volume" controlWidth="16rem">
      <Stateful initial={50}>
        {(value, setValue) => <Input.Range min={0} max={100} suffix="%" value={value} onChange={setValue} />}
      </Stateful>
    </Section.Row>
  </Section.RowGroup>
)

export const Rows = meta.story({ args: { children: rows } })

export const WithActions = meta.story({
  args: {
    actions: <Button variant="secondary">Reset</Button>,
    children: rows
  }
})

export const FreeFormBody = meta.story({
  args: { children: <Section.Body>Any content, with padding around it.</Section.Body> }
})

/** `Section.Rows` repeats the dividers where the rows aren't direct children of the section */
export const RowsAndOtherContent = meta.story({
  args: {
    children: (
      <>
        <Section.Body>Applies to every notification.</Section.Body>
        <div>
          <Section.Rows>
            {rows}
            <Section.Body>
              <Section.RowTitle>Custom Sounds</Section.RowTitle>
              <p>None yet</p>
            </Section.Body>
          </Section.Rows>
        </div>
      </>
    )
  }
})

export const Collapsible = meta.story({
  args: {
    collapsible: true,
    children: rows
  }
})

export const Collapsed = meta.story({
  args: {
    collapsible: true,
    defaultCollapsed: true,
    children: rows
  }
})

/** Shows the rows that match, and the sections that have any */
export const Search = meta.story({
  render: (args) => (
    <Stateful initial="volume">
      {(search, setSearch) => (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          <Input.Text aria-label="Search" placeholder="Search" value={search} onChange={setSearch} />
          <SectionSearchResults search={search} empty={<p>Nothing found</p>}>
            <Section {...args}>{rows}</Section>
            <Section title="Display">
              <Section.Row title="Brightness" />
            </Section>
          </SectionSearchResults>
        </div>
      )}
    </Stateful>
  )
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should show its body and actions when not collapsible', async ({ mount }) => {
  const canvas = await mount(
    <Section title="Section" actions={<span>Action</span>}>
      Body
    </Section>
  )

  await expect(canvas.queryByRole('button', { name: 'Section' })).not.toBeInTheDocument()
  await expect(canvas.getByText('Body')).toBeInTheDocument()
  await expect(canvas.getByText('Action')).toBeInTheDocument()
})

Tests.test(
  'should start collapsed to its header and expand when the title is clicked',
  async ({ mount, userEvent }) => {
    const canvas = await mount(
      <Section title="Section" actions={<span>Action</span>} collapsible defaultCollapsed>
        Body
      </Section>
    )

    const toggle = canvas.getByRole('button', { name: 'Section' })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(canvas.queryByText('Body')).not.toBeInTheDocument()
    await expect(canvas.queryByText('Action')).not.toBeInTheDocument()

    await userEvent.click(toggle)

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(canvas.getByText('Body')).toBeInTheDocument()
    await expect(canvas.getByText('Action')).toBeInTheDocument()
  }
)

const renderSearch = (search: string, defaultCollapsed = true) => (
  <SectionSearchResults search={search} empty="Nothing found">
    <Section title="Sound" collapsible defaultCollapsed={defaultCollapsed}>
      <Section.Row title="Volume" />
      <Section.Row title="Balance" />
    </Section>
  </SectionSearchResults>
)

Tests.test('should show the matching rows of a collapsed section while searching', async ({ mount, canvas }) => {
  const { rerender } = await mountRerenderable(mount, renderSearch(''))
  await expect(canvas.queryByText('Volume')).not.toBeInTheDocument()

  rerender(renderSearch('volume'))

  await expect(canvas.getByText('Volume')).toBeVisible()
  await expect(canvas.queryByText('Balance')).not.toBeInTheDocument()
  await expect(canvas.queryByText('Nothing found')).not.toBeInTheDocument()

  rerender(renderSearch(''))

  await expect(canvas.queryByText('Volume')).not.toBeInTheDocument()
})

Tests.test(
  'should stay collapsed or open after a search in which its title was clicked',
  async ({ mount, canvas, step, userEvent }) => {
    for (const isCollapsed of [true, false]) {
      await step(isCollapsed ? 'collapsed' : 'open', async () => {
        const { rerender } = await mountRerenderable(mount, renderSearch('', isCollapsed))
        rerender(renderSearch('volume', isCollapsed))
        await expect(canvas.queryByRole('button', { name: 'Sound' })).not.toBeInTheDocument()

        await userEvent.click(canvas.getByText('Sound'))
        await expect(canvas.getByText('Volume')).toBeVisible()
        rerender(renderSearch('', isCollapsed))

        await expect(canvas.getByRole('button', { name: 'Sound' })).toHaveAttribute(
          'aria-expanded',
          String(!isCollapsed)
        )
      })
    }
  }
)

Tests.test('should show a matching row with the rest of its group while searching', async ({ mount }) => {
  const canvas = await mount(
    <SectionSearchResults search="effects" empty="Nothing found">
      <Section title="Sound">
        <div>
          <Section.RowGroup>
            <Section.Row title="Sound Effects" />
            <Section.Row title="Volume" />
          </Section.RowGroup>
        </div>
        <Section.Row title="Balance" />
      </Section>
      <Section title="Display">
        <Section.Row title="Brightness" />
      </Section>
    </SectionSearchResults>
  )

  await expect(canvas.getByText('Sound Effects')).toBeVisible()
  await expect(canvas.getByText('Volume')).toBeVisible()
  await expect(canvas.queryByText('Balance')).not.toBeInTheDocument()
  await expect(canvas.getByText('Display')).not.toBeVisible()
})

Tests.test('should find every row of a section by its title', async ({ mount }) => {
  const canvas = await mount(
    <SectionSearchResults search="sound" empty="Nothing found">
      <Section title="Sound">
        <Section.Row title="Volume" />
        <Section.Row title="Balance" />
      </Section>
    </SectionSearchResults>
  )

  await expect(canvas.getByText('Volume')).toBeVisible()
  await expect(canvas.getByText('Balance')).toBeVisible()
})

Tests.test('should name the control of a row that is outside a section', async ({ mount }) => {
  const canvas = await mount(
    <Section.Row title="Volume">
      <Input.Text value="" onChange={fn()} />
    </Section.Row>
  )

  await expect(canvas.getByRole('textbox', { name: 'Volume' })).toBeVisible()
})

Tests.test('should only scroll a body that is scrollable', async ({ mount }) => {
  const canvas = await mount(
    <>
      <Section.Body data-testid="body">Body</Section.Body>
      <Section.Body data-testid="scrollable" isScrollable>
        Body
      </Section.Body>
    </>
  )

  await expect(canvas.getByTestId('body')).toHaveStyle({ overflow: 'visible' })
  await expect(canvas.getByTestId('scrollable')).toHaveStyle({ overflow: 'auto' })
})

Tests.test('should show the focus ring on an element with the section mixin', async ({ mount, userEvent }) => {
  const canvas = await mount(<SectionStyledButton>Open</SectionStyledButton>)
  const button = canvas.getByRole('button', { name: 'Open' })
  // The outer ring of theme.shadows.focusRing
  const ring = '0px 0px 0px 4px'

  await expect(getComputedStyle(button).boxShadow).not.toContain(ring)

  await userEvent.tab()

  await expect(button).toHaveFocus()
  await expect(getComputedStyle(button).boxShadow).toContain(ring)
})
