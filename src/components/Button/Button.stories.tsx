import { PencilIcon, PlusIcon } from 'lucide-react'
import { ComponentProps, createRef } from 'react'
import styled from 'styled-components'
import { expect, fn, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { mountRerenderable, TEST_PARAMETERS } from '../../../.storybook/test-utils'
import MenuItem from '../MenuItem'
import Tooltip from '../Tooltip'
import Button from './Button'

const meta = preview.meta({
  title: 'Actions/Button',
  component: Button,
  args: {
    children: 'Save',
    onClick: fn()
  }
})

export const Primary = meta.story({})

export const Secondary = meta.story({ args: { variant: 'secondary' } })

export const Outline = meta.story({ args: { variant: 'outline' } })

export const Ghost = meta.story({ args: { variant: 'ghost' } })

export const Danger = meta.story({
  args: {
    variant: 'danger',
    children: 'Delete'
  }
})

export const Disabled = meta.story({ args: { disabled: true } })

export const WithIcon = meta.story({
  args: {
    children: (
      <>
        <PlusIcon size={16} />
        Add
      </>
    )
  }
})

const ICON_ONLY_ARGS = {
  title: 'Rename',
  children: <PencilIcon />
}

export const IconOnly = meta.story({ args: ICON_ONLY_ARGS })

export const IconOnlyGhost = meta.story({
  args: {
    ...ICON_ONLY_ARGS,
    variant: 'ghost'
  }
})

export const IconOnlyDisabled = meta.story({
  args: {
    ...ICON_ONLY_ARGS,
    disabled: true
  }
})

const MENU_ARGS = {
  children: 'Create',
  menuTitle: 'More options',
  menu: (
    <>
      <MenuItem>From Template</MenuItem>
      <MenuItem>From File</MenuItem>
    </>
  )
}

export const WithMenu = meta.story({ args: MENU_ARGS })

export const WithMenuSecondary = meta.story({
  args: {
    ...MENU_ARGS,
    variant: 'secondary'
  }
})

export const WithMenuDisabled = meta.story({
  args: {
    ...MENU_ARGS,
    disabled: true
  }
})

export const WithMenuIconOnly = meta.story({
  args: {
    ...MENU_ARGS,
    title: 'Create',
    children: <PlusIcon size={16} />
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should be square with only an icon', async ({ mount }) => {
  const canvas = await mount(
    <Button title="Rename">
      <PencilIcon data-testid="icon" />
    </Button>
  )

  const button = canvas.getByRole('button').getBoundingClientRect()
  const icon = canvas.getByTestId('icon').getBoundingClientRect()

  await expect(button.width).toBe(button.height)
  await expect(icon.left - button.left).toBeCloseTo(button.right - icon.right)
  await expect(icon.left - button.left).toBeCloseTo(icon.top - button.top)
})

Tests.test('should be as wide as its content with text', async ({ mount }) => {
  const canvas = await mount(
    <Button>
      <PencilIcon size={16} />
      Rename
    </Button>
  )

  const { width, height } = canvas.getByRole('button').getBoundingClientRect()

  await expect(width).toBeGreaterThan(height)
})

Tests.test('should show its title as a tooltip, not as the native one', async ({ mount, userEvent }) => {
  const canvas = await mount(<Button title="Saves all changes">Save</Button>)
  const button = canvas.getByRole('button', { name: 'Save' })

  await userEvent.tab()

  await expect(await screen.findByRole('tooltip')).toHaveTextContent('Saves all changes')
  await expect(button).toHaveFocus()
  await expect(button).not.toHaveAttribute('title')
  await expect(button).not.toHaveAttribute('aria-label')
})

Tests.test('should be named after its title with only an icon', async ({ mount, userEvent }) => {
  const canvas = await mount(
    <Button title="Rename">
      <PencilIcon />
    </Button>
  )

  await userEvent.hover(canvas.getByRole('button', { name: 'Rename' }))

  await expect(await screen.findByRole('tooltip')).toHaveTextContent('Rename')
})

Tests.test('should prefer an aria-label over its title as the name', async ({ mount }) => {
  const canvas = await mount(
    <Button title="Rename" aria-label="Rename File">
      <PencilIcon />
    </Button>
  )

  await expect(canvas.getByRole('button', { name: 'Rename File' })).toBeInTheDocument()
})

Tests.test('should call onClick only while it is enabled', async ({ mount, userEvent }) => {
  const onClick = fn()
  const onDisabledClick = fn()
  const canvas = await mount(
    <>
      <Button title="Rename" onClick={onClick}>
        <PencilIcon />
      </Button>
      <Button title="Add" disabled onClick={onDisabledClick}>
        <PlusIcon />
      </Button>
    </>
  )

  await userEvent.click(canvas.getByRole('button', { name: 'Rename' }))
  canvas.getByRole('button', { name: 'Add' }).click()

  await expect(onClick).toHaveBeenCalledTimes(1)
  await expect(onDisabledClick).not.toHaveBeenCalled()
})

Tests.test('should forward its props and ref with a title', async ({ mount, userEvent }) => {
  const ref = createRef<HTMLButtonElement>()
  const onPointerDown = fn()
  const onFocus = fn()
  const canvas = await mount(
    <Button ref={ref} title="Rename" name="rename" onPointerDown={onPointerDown} onFocus={onFocus}>
      <PencilIcon />
    </Button>
  )
  const button = canvas.getByRole('button', { name: 'Rename' })

  await userEvent.click(button)

  await expect(ref.current).toBe(button)
  await expect(button).toHaveAttribute('name', 'rename')
  await expect(button).toHaveAttribute('type', 'button')
  await expect(onPointerDown).toHaveBeenCalledTimes(1)
  await expect(onFocus).toHaveBeenCalledTimes(1)
})

Tests.test('should work inside a tooltip', async ({ mount, userEvent }) => {
  const ref = createRef<HTMLButtonElement>()
  const canvas = await mount(
    <Tooltip content="Renames the file">
      <Button ref={ref} aria-label="Rename">
        <PencilIcon />
      </Button>
    </Tooltip>
  )

  await userEvent.tab()

  await expect(ref.current).toBe(canvas.getByRole('button', { name: 'Rename' }))
  await expect(await screen.findByRole('tooltip')).toHaveTextContent('Renames the file')
})

const createButtonWithMenu = (props: Partial<ComponentProps<typeof Button>> = {}, onItemClick = fn()) => (
  <Button
    aria-label="Create File"
    {...props}
    menuTitle="More options"
    menu={<MenuItem onClick={onItemClick}>Import File</MenuItem>}
  >
    Create
  </Button>
)

Tests.test('should run the main action when the main button is clicked', async ({ mount, userEvent }) => {
  const onClick = fn()
  const canvas = await mount(createButtonWithMenu({ onClick }))

  await userEvent.click(canvas.getByRole('button', { name: 'Create File' }))

  await expect(onClick).toHaveBeenCalledTimes(1)
  await expect(screen.queryByText('Import File')).toBeNull()
})

Tests.test('should open the menu from the chevron and run the chosen item', async ({ mount, userEvent }) => {
  const onClick = fn()
  const onItemClick = fn()
  const canvas = await mount(createButtonWithMenu({ onClick }, onItemClick))

  const chevron = canvas.getByRole('button', { name: 'More options' })
  await userEvent.click(chevron)

  await expect(chevron).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(screen.getByText('Import File'))

  await expect(onItemClick).toHaveBeenCalledTimes(1)
  await expect(onClick).not.toHaveBeenCalled()
})

Tests.test('should keep the chevron narrower than it is tall', async ({ mount }) => {
  const canvas = await mount(createButtonWithMenu())

  const main = canvas.getByRole('button', { name: 'Create File' }).getBoundingClientRect()
  const chevron = canvas.getByRole('button', { name: 'More options' }).getBoundingClientRect()

  await expect(chevron.height).toBe(main.height)
  await expect(chevron.left).toBe(main.right)
  // The icon, the padding and the borders
  await expect(chevron.width).toBe(16 + 2 * 6 + 2)
})

Tests.test('should have no chevron or wrapper without a menu', async ({ mount }) => {
  const canvas = await mount(
    <div data-testid="parent">
      <Button>Create</Button>
    </div>
  )

  await expect(canvas.getAllByRole('button')).toHaveLength(1)
  await expect(canvas.getByRole('button').parentElement).toBe(canvas.getByTestId('parent'))
})

Tests.test('should pass its ref and props to the main button next to a menu', async ({ mount, userEvent }) => {
  const ref = createRef<HTMLButtonElement>()
  const canvas = await mount(
    createButtonWithMenu({
      ref,
      title: 'Creates an empty file',
      type: 'submit',
      name: 'create'
    })
  )
  const main = canvas.getByRole('button', { name: 'Create File' })

  await userEvent.tab()

  await expect(ref.current).toBe(main)
  await expect(main).toHaveAttribute('type', 'submit')
  await expect(main).toHaveAttribute('name', 'create')
  await expect(await screen.findByRole('tooltip')).toHaveTextContent('Creates an empty file')
  await expect(canvas.getByRole('button', { name: 'More options' })).toHaveAttribute('type', 'button')
})

const MovedButton = styled(Button)`
  margin-left: 3rem;
`

Tests.test('should style both buttons as one with its className', async ({ mount }) => {
  const canvas = await mount(
    <MovedButton menuTitle="More options" menu={<MenuItem>Import File</MenuItem>}>
      Create
    </MovedButton>
  )

  const main = canvas.getByRole('button', { name: 'Create' })
  const chevron = canvas.getByRole('button', { name: 'More options' })

  await expect(main.parentElement).toBe(chevron.parentElement)
  await expect(main.parentElement).toHaveStyle({ marginLeft: '48px' })
  await expect(main).toHaveStyle({ marginLeft: '0px' })
})

Tests.test('should disable the main button and the chevron', async ({ mount }) => {
  const onClick = fn()
  const canvas = await mount(
    createButtonWithMenu({
      onClick,
      disabled: true
    })
  )
  const main = canvas.getByRole('button', { name: 'Create File' })
  const chevron = canvas.getByRole('button', { name: 'More options' })

  main.click()
  chevron.click()

  await expect(main).toBeDisabled()
  await expect(chevron).toBeDisabled()
  await expect(onClick).not.toHaveBeenCalled()
  await expect(chevron).toHaveAttribute('aria-expanded', 'false')
  await expect(screen.queryByText('Import File')).toBeNull()
})

Tests.test('should close the menu when it gets disabled', async ({ mount, userEvent }) => {
  const { rerender } = await mountRerenderable(mount, createButtonWithMenu())
  await userEvent.click(screen.getByRole('button', { name: 'More options' }))
  await expect(await screen.findByText('Import File')).toBeInTheDocument()

  rerender(createButtonWithMenu({ disabled: true }))

  await waitFor(() => expect(screen.queryByText('Import File')).toBeNull())
})
