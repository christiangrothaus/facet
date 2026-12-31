import { KeyboardEvent, ReactElement, useRef, useState } from 'react'
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { OverlayFrame } from '../../../.storybook/OverlayFrame'
import preview from '../../../.storybook/preview'
import Input from '../Input'
import Tooltip from '../Tooltip'
import { addLayerRoots, TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import LabelsProvider from '../../providers/LabelsProvider'
import Button from '../Button'
import { ModalContent } from './ModalContent'
import { ModalFooter } from './ModalFooter'
import { ModalHeader } from './ModalHeader'
import { Stateful } from '../../../.storybook/Stateful'
import { Modal } from './Modal'

/** The footer leaves the layout of its buttons to the app */
const BUTTON_ROW = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '0.5rem'
}

const meta = preview.meta({
  title: 'Overlays/Modal',
  component: Modal,
  args: { isOpen: false }
})

export const Default = meta.story({
  render: () => (
    <Stateful initial={false}>
      {(isOpen, setIsOpen) => (
        <>
          <Button onClick={() => setIsOpen(true)}>Open</Button>
          <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
            <ModalHeader>Rename Document</ModalHeader>
            <ModalContent>
              <Stateful initial="Quarterly Report">
                {(name, setName) => <Input.Text label="Name" value={name} onChange={setName} />}
              </Stateful>
            </ModalContent>
            <ModalFooter>
              <div style={BUTTON_ROW}>
                <Button variant="secondary" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setIsOpen(false)}>Save</Button>
              </div>
            </ModalFooter>
          </Modal>
        </>
      )}
    </Stateful>
  )
})

const ConfirmationExample = () => {
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <Stateful initial={false}>
      {(isOpen, setIsOpen) => (
        <>
          <Button variant="danger" onClick={() => setIsOpen(true)}>
            Delete
          </Button>
          <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} initialFocusRef={cancelRef}>
            <ModalHeader>Delete Document?</ModalHeader>
            <ModalContent>This can&apos;t be undone.</ModalContent>
            <ModalFooter>
              <div style={BUTTON_ROW}>
                <Button ref={cancelRef} variant="secondary" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button variant="danger" onClick={() => setIsOpen(false)}>
                  Delete
                </Button>
              </div>
            </ModalFooter>
          </Modal>
        </>
      )}
    </Stateful>
  )
}

/** Confirmations put the initial focus on Cancel */
export const Confirmation = meta.story({ render: () => <ConfirmationExample /> })

const OPTIONS = [
  {
    value: 'public',
    label: 'Public'
  },
  {
    value: 'private',
    label: 'Private'
  }
]

type ExampleProps = {
  onClose?: () => void
  onParentKeyDown?: (event: KeyboardEvent) => void
  onSelect?: (value: string | number) => void
  /** Keeps the modal open, like one that is busy */
  refusesToClose?: boolean
  focusesInput?: boolean
}

const Example = ({ onClose, onParentKeyDown, onSelect, refusesToClose, focusesInput }: ExampleProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClose = () => {
    onClose?.()
    if (!refusesToClose) setIsOpen(false)
  }

  return (
    <div onKeyDown={onParentKeyDown}>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <Modal isOpen={isOpen} onClose={handleClose} initialFocusRef={focusesInput ? inputRef : undefined}>
        <Modal.Header>Example Title</Modal.Header>
        <Modal.Content>
          <input ref={inputRef} aria-label="Name" />
          <Input.Color label="Color" value="#ff0000" onChange={fn()} />
          <Input.Select name="visibility" value="public" options={OPTIONS} onChange={onSelect ?? fn()} />
          <Tooltip content="Helpful hint">
            <button type="button">Hinted</button>
          </Tooltip>
        </Modal.Content>
        <Modal.Footer>
          <button type="button">Last</button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

type OpenModalContext = {
  mount: (ui: ReactElement) => Promise<unknown>
  userEvent: { click: (element: Element) => Promise<void> }
}

const openModal = async ({ mount, userEvent }: OpenModalContext, props: ExampleProps = {}) => {
  await mount(<Example {...props} />)
  await userEvent.click(getButton('Open'))
  await waitFor(() => expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement))
}

const getButton = (name: string) => screen.getByRole('button', { name })
const queryModal = () => screen.queryByRole('dialog', { name: 'Example Title' })
const getDropdownTrigger = () => document.querySelector<HTMLElement>('button[name="visibility"]')!
const expectModalClosed = () => waitFor(() => expect(queryModal()).not.toBeInTheDocument())

export const Open = Default.extend({
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <OverlayFrame height="24rem">
        <Story />
      </OverlayFrame>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
    await waitUntilStill(await screen.findByRole('dialog', { name: 'Rename Document' }))
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS,
  beforeEach: () => addLayerRoots(['root', 'alert', 'popper'])
})

Tests.test('should be a modal dialog named by its header, and take the focus', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })

  const dialog = screen.getByRole('dialog', { name: 'Example Title' })
  await expect(dialog).toHaveAttribute('aria-modal', 'true')
  await expect(dialog).toHaveFocus()
})

Tests.test('should focus the given element first', async ({ mount, userEvent }) => {
  await openModal(
    {
      mount,
      userEvent
    },
    { focusesInput: true }
  )

  await expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
})

Tests.test('should close once on Escape and give the focus back to the opener', async ({ mount, userEvent }) => {
  const onClose = fn()
  await openModal(
    {
      mount,
      userEvent
    },
    { onClose }
  )

  await userEvent.keyboard('{Escape}')

  await waitFor(() => expect(getButton('Open')).toHaveFocus())
  await expectModalClosed()
  await expect(onClose).toHaveBeenCalledTimes(1)
})

Tests.test('should give the focus back when closed with the close button', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })

  await userEvent.click(getButton('Close'))

  await waitFor(() => expect(getButton('Open')).toHaveFocus())
  await expectModalClosed()
})

Tests.test('should give the focus back when closed with the backdrop', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })

  await userEvent.click(screen.getByTestId('modal-backdrop'))

  await waitFor(() => expect(getButton('Open')).toHaveFocus())
  await expectModalClosed()
})

Tests.test('should keep Tab and Shift+Tab inside', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })

  getButton('Last').focus()
  await userEvent.tab()
  await waitFor(() => expect(getButton('Close')).toHaveFocus())

  await userEvent.tab({ shift: true })
  await waitFor(() => expect(getButton('Last')).toHaveFocus())
})

Tests.test('should stay open with the focus inside when closing is refused', async ({ mount, userEvent }) => {
  const onClose = fn()
  await openModal(
    {
      mount,
      userEvent
    },
    {
      onClose,
      refusesToClose: true
    }
  )

  await userEvent.keyboard('{Escape}')
  await userEvent.click(screen.getByTestId('modal-backdrop'))

  await expect(onClose).toHaveBeenCalledTimes(2)
  await expect(queryModal()).toHaveFocus()
})

Tests.test('should ignore Escape without an onClose', async ({ mount }) => {
  await mount(
    <Modal isOpen>
      <Modal.Header>Example Title</Modal.Header>
    </Modal>
  )

  await fireEvent.keyDown(document.body, { key: 'Escape' })

  await expect(queryModal()).toBeInTheDocument()
})

Tests.test('should keep pressed keys from the components and the page around it', async ({ mount, userEvent }) => {
  const onParentKeyDown = fn()
  const onDocumentKeyDown = fn()
  await openModal(
    {
      mount,
      userEvent
    },
    { onParentKeyDown }
  )
  document.addEventListener('keydown', onDocumentKeyDown)

  await userEvent.keyboard('{Delete}{Backspace} a')
  document.removeEventListener('keydown', onDocumentKeyDown)

  await expect(onParentKeyDown).not.toHaveBeenCalled()
  await expect(onDocumentKeyDown).not.toHaveBeenCalled()
})

Tests.test(
  'should keep notifications and menus available to assistive tech, but not the page',
  async ({ mount, userEvent }) => {
    await openModal({
      mount,
      userEvent
    })

    await expect(document.getElementById('alert')).not.toHaveAttribute('aria-hidden')
    await expect(document.getElementById('popper')).not.toHaveAttribute('aria-hidden')
    await expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument()
  }
)

Tests.test('should close an open color picker before the modal', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })
  await userEvent.click(screen.getByTestId('color-input-trigger'))
  await expect(await screen.findByRole('textbox', { name: /hex/i })).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')

  await expect(screen.getByTestId('color-input-trigger')).toHaveAttribute('aria-expanded', 'false')
  await expect(queryModal()).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expectModalClosed()
})

Tests.test('should close an open tooltip before the modal', async ({ mount, userEvent }) => {
  await openModal({
    mount,
    userEvent
  })
  await userEvent.hover(getButton('Hinted'))
  await screen.findByRole('tooltip')

  await userEvent.keyboard('{Escape}')

  await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument())
  await expect(queryModal()).toBeInTheDocument()
})

Tests.test(
  'should close an open dropdown before the modal, with the focus back on its trigger',
  async ({ mount, userEvent }) => {
    await openModal({
      mount,
      userEvent
    })
    await userEvent.click(getButton('Public'))
    await waitFor(() => expect(screen.getByRole('option', { name: 'Public' })).toHaveFocus())

    await userEvent.keyboard('{Escape}')

    await waitFor(() => expect(document.getElementById('popper')).toBeEmptyDOMElement())
    await expect(queryModal()).toBeInTheDocument()
    await expect(getDropdownTrigger()).toHaveFocus()
  }
)

Tests.test('should let the keyboard choose from a dropdown', async ({ mount, userEvent }) => {
  const onSelect = fn()
  await openModal(
    {
      mount,
      userEvent
    },
    { onSelect }
  )
  getDropdownTrigger().focus()

  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(document.getElementById('popper')).toContainElement(document.activeElement as HTMLElement))
  await userEvent.keyboard('{ArrowDown}{Enter}')

  await expect(onSelect).toHaveBeenCalledWith('private')
  await expect(getDropdownTrigger()).toHaveFocus()
  await expect(queryModal()).toBeInTheDocument()
})

Tests.test('should name the close button with the translated label', async ({ mount }) => {
  await mount(
    <LabelsProvider labels={{ close: 'Schließen' }}>
      <Modal isOpen onClose={fn()}>
        <Modal.Header>Title</Modal.Header>
      </Modal>
    </LabelsProvider>
  )

  await expect(await screen.findByRole('button', { name: 'Schließen' })).toBeInTheDocument()
})
