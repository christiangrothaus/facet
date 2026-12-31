import { ReactElement, useState } from 'react'
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { OverlayFrame } from '../../../.storybook/OverlayFrame'
import preview from '../../../.storybook/preview'
import { Modal } from '../Modal'
import { addLayerRoots, TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import MenuItem from '../MenuItem'
import { Stateful } from '../../../.storybook/Stateful'
import { RightClickMenu } from './RightClickMenu'

const meta = preview.meta({
  title: 'Overlays/RightClickMenu',
  component: RightClickMenu,
  args: { element: null }
})

export const Default = meta.story({
  render: () => (
    <Stateful<HTMLElement | null> initial={null}>
      {(element, setElement) => (
        <>
          <div
            ref={setElement}
            tabIndex={0}
            style={{
              padding: '3rem',
              border: '1px dashed currentColor',
              textAlign: 'center'
            }}
          >
            Right-click here
          </div>
          <RightClickMenu element={element}>
            <MenuItem>Copy</MenuItem>
            <MenuItem>Paste</MenuItem>
          </RightClickMenu>
        </>
      )}
    </Stateful>
  )
})

type ExampleProps = {
  onDelete: () => void
}

const Example = ({ onDelete }: ExampleProps) => {
  const [element, setElement] = useState<HTMLElement | null>(null)

  return (
    <>
      <button type="button" ref={setElement}>
        Image
      </button>
      <RightClickMenu element={element}>
        <MenuItem onClick={fn()}>Deselect</MenuItem>
        <MenuItem onClick={onDelete}>Delete</MenuItem>
      </RightClickMenu>
    </>
  )
}

const getImage = () => screen.getByRole('button', { name: 'Image' })

// Shift+F10 and the Menu key fire this on the focused element too
const openMenu = async () => {
  getImage().focus()
  await fireEvent.contextMenu(getImage())
}

const openMenuInModal = async (mount: (ui: ReactElement) => Promise<unknown>) => {
  const onClose = fn()
  const onDelete = fn()
  await mount(
    <Modal isOpen onClose={onClose}>
      <Modal.Header>Settings</Modal.Header>
      <Modal.Content>
        <Example onDelete={onDelete} />
      </Modal.Content>
    </Modal>
  )
  await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus())
  await openMenu()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Deselect' })).toHaveFocus())

  return {
    onClose,
    onDelete
  }
}

export const Open = Default.extend({
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <OverlayFrame height="16rem">
        <Story />
      </OverlayFrame>
    )
  ],
  play: async ({ canvas }) => {
    const target = canvas.getByText('Right-click here')
    const { left, top } = target.getBoundingClientRect()
    await fireEvent.contextMenu(target, {
      clientX: left + 24,
      clientY: top + 24
    })
    const item = await screen.findByRole('button', { name: 'Paste' })
    await waitUntilStill(item.parentElement as HTMLElement)
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS,
  beforeEach: () => addLayerRoots(['root'])
})

Tests.test('should close only the menu on Escape in a modal and give the focus back', async ({ mount, userEvent }) => {
  const { onClose } = await openMenuInModal(mount)

  await userEvent.keyboard('{Escape}')

  await waitFor(() => expect(screen.queryByText('Delete')).not.toBeInTheDocument())
  await expect(onClose).not.toHaveBeenCalled()
  await waitFor(() => expect(getImage()).toHaveFocus())

  await userEvent.keyboard('{Escape}')
  await expect(onClose).toHaveBeenCalledTimes(1)
})

Tests.test('should let the keyboard choose an item in a modal', async ({ mount, userEvent }) => {
  const { onClose, onDelete } = await openMenuInModal(mount)

  await userEvent.tab()
  await userEvent.keyboard('{Enter}')

  await expect(onDelete).toHaveBeenCalledTimes(1)
  await waitFor(() => expect(screen.queryByText('Delete')).not.toBeInTheDocument())
  await expect(onClose).not.toHaveBeenCalled()
  await waitFor(() => expect(getImage()).toHaveFocus())
})

Tests.test(
  'should leave the focus where it is outside a modal and run the clicked item',
  async ({ mount, userEvent }) => {
    const onDelete = fn()
    await mount(<Example onDelete={onDelete} />)

    await openMenu()
    await expect(getImage()).toHaveFocus()

    await userEvent.click(screen.getByText('Delete'))
    await expect(onDelete).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByText('Delete')).not.toBeInTheDocument())
  }
)

Tests.test('should close on a press outside', async ({ mount }) => {
  await mount(<Example onDelete={fn()} />)
  await openMenu()
  await expect(screen.getByText('Delete')).toBeInTheDocument()

  await fireEvent.pointerDown(document.body)

  await waitFor(() => expect(screen.queryByText('Delete')).not.toBeInTheDocument())
})

Tests.test('should close on Escape', async ({ mount }) => {
  await mount(<Example onDelete={fn()} />)
  await openMenu()
  await expect(screen.getByText('Delete')).toBeInTheDocument()

  await fireEvent.keyDown(document.body, { key: 'Escape' })

  await waitFor(() => expect(screen.queryByText('Delete')).not.toBeInTheDocument())
})
