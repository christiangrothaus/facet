import { CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { ComponentProps, ReactElement, ReactNode } from 'react'
import { OverlayFrame } from '../../../.storybook/OverlayFrame'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import MenuItem, { MenuDivider, MenuHeader } from '../MenuItem'
import Input from '../Input'
import { Stateful } from '../../../.storybook/Stateful'
import Dropdown from './Dropdown'

const sortMenu = (
  <Stateful initial="Name">
    {(value, setValue) => (
      <>
        {['Name', 'Date', 'Size'].map((option) => (
          <MenuItem key={option} checked={value === option} closeOnClick={false} onClick={() => setValue(option)}>
            {option}
          </MenuItem>
        ))}
      </>
    )}
  </Stateful>
)

const renameForm = (
  <Stateful initial="Untitled">
    {(value, setValue) => <Input.Text label="Name" value={value} onChange={setValue} />}
  </Stateful>
)

const meta = preview.meta({
  title: 'Overlays/Dropdown',
  component: Dropdown,
  args: {
    variant: 'secondary',
    children: [
      'Options',
      <>
        <MenuItem icon={<CopyIcon size={16} />}>Duplicate</MenuItem>
        <MenuItem icon={<PencilIcon size={16} />}>Rename</MenuItem>
        <MenuDivider />
        <MenuItem danger icon={<Trash2Icon size={16} />}>
          Delete
        </MenuItem>
      </>
    ]
  }
})

export const Default = meta.story()

export const WithHeader = meta.story({
  args: {
    children: [
      'Options',
      <>
        <MenuHeader>Quarterly Report</MenuHeader>
        <MenuItem>Open</MenuItem>
        <MenuItem disabled>Share</MenuItem>
      </>
    ]
  }
})

export const Checkable = meta.story({
  args: {
    children: ['Sort by', sortMenu]
  }
})

/** A popup with other controls has the `dialog` role, so arrow keys stay with them */
export const WithControls = meta.story({
  args: {
    title: 'Rename',
    popupRole: 'dialog',
    children: ['Rename', renameForm]
  }
})

export const Open = Default.extend({
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <OverlayFrame height="16rem">
        <Story />
      </OverlayFrame>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Options' }))
    await waitUntilStill(await screen.findByRole('menu'))
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const getTrigger = () => screen.getByRole('button', { name: 'Options' })
const getItem = (name: string) => screen.getByRole('menuitem', { name })
const expectFocus = (getElement: () => HTMLElement) => waitFor(() => expect(getElement()).toHaveFocus())
const expectClosed = () => waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())

const createDropdown = (onClick?: () => void) => (
  <Dropdown title="Options">
    <span>Options</span>
    <MenuItem onClick={onClick}>Rename</MenuItem>
  </Dropdown>
)

type MenuOptions = {
  props?: Partial<ComponentProps<typeof Dropdown>>
  children?: ReactNode
}

/** Shows a closed menu with a button after it, and the focus on its trigger */
const mountMenu = async (mount: (ui: ReactElement) => Promise<unknown>, { props, children }: MenuOptions = {}) => {
  const onChoose = fn()
  await mount(
    <>
      <Dropdown title="Options" {...props}>
        <span>Options</span>
        {children ?? (
          <>
            <MenuItem onClick={() => onChoose('first')}>First</MenuItem>
            <MenuItem disabled>Disabled</MenuItem>
            <MenuItem onClick={() => onChoose('second')}>Second</MenuItem>
            <MenuItem onClick={() => onChoose('third')}>Third</MenuItem>
          </>
        )}
      </Dropdown>
      <button type="button">After</button>
    </>
  )
  getTrigger().focus()

  return onChoose
}

Tests.test('should close on Escape', async ({ mount, userEvent }) => {
  await mount(createDropdown())
  await userEvent.click(getTrigger())
  await expect(getTrigger()).toHaveAttribute('aria-expanded', 'true')

  await userEvent.keyboard('{Escape}')

  await expect(getTrigger()).toHaveAttribute('aria-expanded', 'false')
  await expectFocus(getTrigger)
  await waitFor(() => expect(screen.queryByText('Rename')).not.toBeInTheDocument())
})

Tests.test(
  'should focus its trigger when a menu item closes it, before the item runs',
  async ({ mount, userEvent }) => {
    let focusedDuringClick: Element | null = null
    await mount(
      createDropdown(() => {
        focusedDuringClick = document.activeElement
      })
    )
    await userEvent.click(getTrigger())

    await userEvent.click(screen.getByText('Rename'))

    await expect(focusedDuringClick).toBe(getTrigger())
  }
)

Tests.test('should leave the focus on the trigger when opened outside a modal', async ({ mount, userEvent }) => {
  await mount(createDropdown())

  await userEvent.click(getTrigger())

  await expect(screen.getByText('Rename')).toBeInTheDocument()
  await expect(getTrigger()).toHaveFocus()
})

Tests.test(
  'should close on a press outside even when the target stops it from bubbling',
  async ({ mount, userEvent }) => {
    const canvas = await mount(
      <>
        <div data-testid="pane" onPointerDown={(event) => event.nativeEvent.stopImmediatePropagation()} />
        {createDropdown()}
      </>
    )

    await userEvent.click(getTrigger())
    await expect(getItem('Rename')).toBeInTheDocument()

    await fireEvent.pointerDown(canvas.getByTestId('pane'))

    await expectClosed()
  }
)

Tests.test('should open on the first item with each key that opens it', async ({ mount, step, userEvent }) => {
  for (const key of ['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}']) {
    await step(`"${key}"`, async () => {
      const onChoose = await mountMenu(mount)

      await userEvent.keyboard(key)

      await expect(getTrigger()).toHaveAttribute('aria-haspopup', 'menu')
      await expect(screen.getByRole('menu', { name: 'Options' })).toBeInTheDocument()
      await expectFocus(() => getItem('First'))
      await expect(onChoose).not.toHaveBeenCalled()
    })
  }
})

Tests.test('should open on the selected item with the keyboard', async ({ mount, userEvent }) => {
  await mountMenu(mount, {
    children: (
      <>
        <MenuItem checked={false}>First</MenuItem>
        <MenuItem checked>Second</MenuItem>
      </>
    )
  })

  await userEvent.keyboard('{Enter}')

  const selected = screen.getByRole('menuitemradio', { name: 'Second' })
  await expectFocus(() => selected)
  await expect(selected).toBeChecked()
})

Tests.test('should move through the enabled items and around the ends', async ({ mount, userEvent }) => {
  await mountMenu(mount)
  await userEvent.keyboard('{Enter}')
  await expectFocus(() => getItem('First'))

  await userEvent.keyboard('{ArrowDown}')
  await expect(getItem('Second')).toHaveFocus()
  await userEvent.keyboard('{End}')
  await expect(getItem('Third')).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}')
  await expect(getItem('First')).toHaveFocus()
  await userEvent.keyboard('{ArrowUp}')
  await expect(getItem('Third')).toHaveFocus()
  await userEvent.keyboard('{Home}')
  await expect(getItem('First')).toHaveFocus()
})

Tests.test('should choose once with Enter and Space', async ({ mount, step, userEvent }) => {
  for (const key of ['{Enter}', ' ']) {
    await step(`"${key}"`, async () => {
      const onChoose = await mountMenu(mount)
      await userEvent.keyboard('{Enter}')
      await expectFocus(() => getItem('First'))
      await userEvent.keyboard('{ArrowDown}')

      await userEvent.keyboard(key)

      await expect(onChoose.mock.calls).toEqual([['second']])
      await expect(getTrigger()).toHaveFocus()
      await expectClosed()
    })
  }
})

Tests.test('should close with Escape and Tab and focus the trigger', async ({ mount, step, userEvent }) => {
  for (const key of ['{Escape}', '{Tab}', '{Shift>}{Tab}{/Shift}']) {
    await step(key, async () => {
      const onChoose = await mountMenu(mount)
      await userEvent.keyboard('{Enter}')
      await expectFocus(() => getItem('First'))

      await userEvent.keyboard(key)

      await expectFocus(getTrigger)
      await expect(onChoose).not.toHaveBeenCalled()
      await expectClosed()
    })
  }
})

Tests.test('should not choose with the Enter that is still held from opening', async ({ mount, userEvent }) => {
  await mountMenu(mount)
  await userEvent.keyboard('{Enter}')

  // Chrome clicks a button for a repeated Enter too, unless it is prevented
  const isAllowed = await fireEvent.keyDown(getItem('First'), {
    key: 'Enter',
    repeat: true
  })

  await expect(isAllowed).toBe(false)
})

Tests.test('should not open again with the Enter that is still held from choosing', async ({ mount, userEvent }) => {
  await mountMenu(mount)
  await userEvent.keyboard('{Enter}')
  await expectFocus(() => getItem('First'))
  await userEvent.keyboard('{Enter}')
  await expect(getTrigger()).toHaveFocus()

  const isAllowed = await fireEvent.keyDown(getTrigger(), {
    key: 'Enter',
    repeat: true
  })
  await expect(isAllowed).toBe(false)
  await expectClosed()

  await userEvent.keyboard('{Enter}')
  await expectFocus(() => getItem('First'))
})

Tests.test('should let the arrow keys into a menu that the mouse opened', async ({ mount, userEvent }) => {
  await mountMenu(mount)
  await userEvent.click(getTrigger())
  await expect(getTrigger()).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}')

  await expectFocus(() => getItem('First'))
})

Tests.test('should close with Tab on the trigger and move on', async ({ mount, userEvent }) => {
  await mountMenu(mount)
  await userEvent.click(getTrigger())

  await userEvent.tab()

  await expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  await expectClosed()
})

Tests.test('should leave the keys to the controls of a popup that holds others', async ({ mount, userEvent }) => {
  await mountMenu(mount, {
    props: { popupRole: 'dialog' },
    children: (
      <>
        <input type="range" aria-label="Size" />
        <input aria-label="Search" />
      </>
    )
  })

  await userEvent.keyboard('{Enter}')
  await expect(getTrigger()).toHaveAttribute('aria-haspopup', 'dialog')
  await expect(screen.getByRole('dialog', { name: 'Options' })).toBeInTheDocument()
  const slider = screen.getByRole('slider', { name: 'Size' })
  await expectFocus(() => slider)

  // `fireEvent` returns whether the browser still handles the key
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
    await expect(await fireEvent.keyDown(slider, { key })).toBe(true)
    await expect(slider).toHaveFocus()
  }

  await userEvent.tab()
  await expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus()

  await userEvent.tab()
  await expectFocus(getTrigger)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})
