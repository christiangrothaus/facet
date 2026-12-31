import { expect, fn, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { mountRerenderable, sleep, TEST_PARAMETERS, waitUntilStill } from '../../../.storybook/test-utils'
import LabelsProvider from '../../providers/LabelsProvider'
import Notification, { NotificationProps } from './Notification'

const meta = preview.meta({
  title: 'Feedback/Notification',
  component: Notification,
  args: {
    onDismiss: fn(),
    notification: {
      id: '1',
      type: 'success',
      message: 'Document saved',
      duration: 10000
    }
  }
})

export const Success = meta.story({
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const Error = meta.story({
  args: {
    notification: {
      id: '2',
      type: 'error',
      message: 'Could not save the document',
      duration: 10000
    }
  },
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const WithAction = meta.story({
  args: {
    action: {
      label: 'Undo',
      onClick: fn()
    }
  },
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const ErrorWithActionAndWaiting = meta.story({
  args: {
    notification: {
      id: '3',
      type: 'error',
      message: 'Could not save the document'
    },
    action: {
      label: 'Try again',
      onClick: fn()
    },
    waitingCount: 2
  },
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const Waiting = meta.story({
  args: { waitingCount: 2 },
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const LongMessage = meta.story({
  args: {
    notification: {
      id: '4',
      type: 'success',
      message:
        'The document was saved to the shared folder, and everyone who follows it will get a message about the changes'
    },
    action: {
      label: 'Open',
      onClick: fn()
    },
    waitingCount: 2
  },
  play: async ({ canvas }) => waitUntilStill(canvas.getByTestId('notification'))
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const createNotification = (
  overrides: Partial<NotificationProps['notification']> = {}
): NotificationProps['notification'] => ({
  id: '1',
  message: 'Test Notification',
  duration: 10000,
  type: 'success',
  ...overrides
})

/** Notes when it was dismissed, to compare it with other times */
const createTimedDismiss = () => {
  let dismissedAt = 0

  const onDismiss = fn(() => {
    dismissedAt = performance.now()
  })

  const waitForDismiss = async () => {
    await waitFor(() => expect(onDismiss).toHaveBeenCalledWith('1'), { timeout: 5000 })

    return dismissedAt
  }

  return {
    onDismiss,
    waitForDismiss
  }
}

Tests.test('should render the notification message', async ({ mount }) => {
  const canvas = await mount(<Notification notification={createNotification()} onDismiss={fn()} />)

  await expect(canvas.getByText('Test Notification')).toBeInTheDocument()
})

Tests.test('should dismiss the notification after the duration', async ({ mount }) => {
  const duration = 400
  const { onDismiss, waitForDismiss } = createTimedDismiss()

  const mountedAt = performance.now()
  await mount(<Notification notification={createNotification({ duration })} onDismiss={onDismiss} />)

  await expect((await waitForDismiss()) - mountedAt).toBeGreaterThanOrEqual(duration - 1)
})

Tests.test('should dismiss the notification if the notification is clicked', async ({ mount, userEvent }) => {
  const onDismiss = fn()
  const canvas = await mount(<Notification notification={createNotification()} onDismiss={onDismiss} />)

  await userEvent.click(canvas.getByTestId('notification'))

  await expect(onDismiss).toHaveBeenCalledWith('1')
})

Tests.test('should dismiss the notification if the close button is clicked', async ({ mount, userEvent }) => {
  const onDismiss = fn()
  const canvas = await mount(<Notification notification={createNotification()} onDismiss={onDismiss} />)

  await userEvent.click(canvas.getByRole('button', { name: 'Dismiss notification' }))

  await expect(onDismiss).toHaveBeenCalledTimes(1)
  await expect(onDismiss).toHaveBeenCalledWith('1')
})

Tests.test('should not restart the timer for a new callback', async ({ mount }) => {
  const duration = 1500
  const notification = createNotification({ duration })
  const onFirstDismiss = fn()
  const { onDismiss, waitForDismiss } = createTimedDismiss()
  const { rerender } = await mountRerenderable(
    mount,
    <Notification notification={notification} onDismiss={onFirstDismiss} />
  )

  await sleep(1000)
  const rerenderedAt = performance.now()
  rerender(<Notification notification={notification} onDismiss={onDismiss} />)

  // At most 500 ms are left, and a restarted timer would take the full duration
  await expect((await waitForDismiss()) - rerenderedAt).toBeLessThan(duration - 1)
  await expect(onFirstDismiss).not.toHaveBeenCalled()
})

Tests.test('should pause the timer while hovered', async ({ mount, userEvent }) => {
  const duration = 1500
  const { onDismiss, waitForDismiss } = createTimedDismiss()
  const mountedAt = performance.now()
  const canvas = await mount(<Notification notification={createNotification({ duration })} onDismiss={onDismiss} />)

  await sleep(800)
  await userEvent.hover(canvas.getByTestId('notification'))
  const shownFor = performance.now() - mountedAt
  await sleep(duration)
  await expect(onDismiss).not.toHaveBeenCalled()

  const leftAt = performance.now()
  await userEvent.unhover(canvas.getByTestId('notification'))
  const timeLeft = (await waitForDismiss()) - leftAt

  // Continues with the rest instead of closing right away or starting over
  await expect(timeLeft).toBeGreaterThanOrEqual(duration - shownFor - 1)
  await expect(timeLeft).toBeLessThan(duration - 1)
})

Tests.test('should render an error notification with its icon and an alert role', async ({ mount }) => {
  const canvas = await mount(<Notification notification={createNotification({ type: 'error' })} onDismiss={fn()} />)

  await expect(canvas.getByRole('alert')).toBeInTheDocument()
  await expect(canvas.getByTestId('notification-icon-error')).toBeInTheDocument()
})

Tests.test('should render a success notification with its icon and a status role', async ({ mount }) => {
  const canvas = await mount(<Notification notification={createNotification({ type: 'success' })} onDismiss={fn()} />)

  await expect(canvas.getByRole('status')).toBeInTheDocument()
  await expect(canvas.getByTestId('notification-icon-success')).toBeInTheDocument()
})

Tests.test('should run the action and dismiss the notification once', async ({ mount, userEvent }) => {
  const calls: string[] = []
  const onClick = fn(() => {
    calls.push('action')
  })
  const onDismiss = fn(() => {
    calls.push('dismiss')
  })
  const canvas = await mount(
    <Notification
      notification={createNotification()}
      action={{
        label: 'Undo',
        onClick
      }}
      onDismiss={onDismiss}
    />
  )

  // The parent hasn't removed it yet at the second click
  await userEvent.dblClick(canvas.getByRole('button', { name: 'Undo' }))

  await expect(calls).toEqual(['action', 'dismiss'])
  await expect(onDismiss).toHaveBeenCalledWith('1')
})

Tests.test('should run the action with the keyboard', async ({ mount, userEvent }) => {
  const onClick = fn()
  const onDismiss = fn()
  const canvas = await mount(
    <Notification
      notification={createNotification()}
      action={{
        label: 'Undo',
        onClick
      }}
      onDismiss={onDismiss}
    />
  )

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  await expect(onClick).toHaveBeenCalledTimes(1)
  await expect(onDismiss).toHaveBeenCalledTimes(1)
})

Tests.test('should only have a close button without an action', async ({ mount }) => {
  const canvas = await mount(<Notification notification={createNotification()} onDismiss={fn()} />)

  await expect(canvas.getAllByRole('button')).toEqual([canvas.getByRole('button', { name: 'Dismiss notification' })])
})

Tests.test('should stay until it is closed without a duration', async ({ mount, userEvent }) => {
  const onDismiss = fn()
  const canvas = await mount(
    <Notification notification={createNotification({ duration: undefined })} onDismiss={onDismiss} />
  )

  // Pausing and continuing must not start a timer either
  await userEvent.hover(canvas.getByTestId('notification'))
  await userEvent.unhover(canvas.getByTestId('notification'))
  await sleep(500)
  await expect(onDismiss).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'Dismiss notification' }))
  await expect(onDismiss).toHaveBeenCalledTimes(1)
})

Tests.test('should show how many notifications are waiting', async ({ mount }) => {
  const { rerender } = await mountRerenderable(
    mount,
    <Notification notification={createNotification()} waitingCount={2} onDismiss={fn()} />
  )

  await expect(screen.getByText('+2')).toBeInTheDocument()
  await expect(screen.getByText('2 more notifications')).toBeInTheDocument()

  rerender(<Notification notification={createNotification()} waitingCount={1} onDismiss={fn()} />)
  await expect(screen.getByText('1 more notification')).toBeInTheDocument()

  rerender(<Notification notification={createNotification()} waitingCount={0} onDismiss={fn()} />)
  await expect(screen.queryByText(/more notification/)).not.toBeInTheDocument()
  await expect(screen.queryByText('+0')).not.toBeInTheDocument()
})

Tests.test('should pause the timer while the focus is inside', async ({ mount, userEvent }) => {
  const duration = 600
  const { onDismiss, waitForDismiss } = createTimedDismiss()
  const canvas = await mount(
    <Notification
      notification={createNotification({ duration })}
      action={{
        label: 'Undo',
        onClick: fn()
      }}
      onDismiss={onDismiss}
    />
  )

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Undo' })).toHaveFocus()

  // Moving to another button inside keeps it paused
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Dismiss notification' })).toHaveFocus()

  // Hovering and leaving doesn't end the pause either
  await userEvent.hover(canvas.getByTestId('notification'))
  await userEvent.unhover(canvas.getByTestId('notification'))
  await sleep(duration * 2)
  await expect(onDismiss).not.toHaveBeenCalled()

  await userEvent.tab()
  await waitForDismiss()
  await expect(onDismiss).toHaveBeenCalledTimes(1)
})

Tests.test('should continue the timer when the focused action is removed', async ({ mount, userEvent }) => {
  const duration = 1000
  const notification = createNotification({ duration })
  const { onDismiss, waitForDismiss } = createTimedDismiss()
  const { rerender } = await mountRerenderable(
    mount,
    <Notification
      notification={notification}
      action={{
        label: 'Undo',
        onClick: fn()
      }}
      onDismiss={onDismiss}
    />
  )

  await userEvent.tab()
  await expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus()
  await sleep(duration * 1.5)
  await expect(onDismiss).not.toHaveBeenCalled()

  rerender(<Notification notification={notification} onDismiss={onDismiss} />)

  await waitForDismiss()
  await expect(onDismiss).toHaveBeenCalledTimes(1)
})

Tests.test('should limit the height of huge messages', async ({ mount, step }) => {
  const messages = {
    'very long': 'A very long message '.repeat(200),
    'without spaces': 'x'.repeat(2000),
    'many lines': Array.from({ length: 50 }, (_, index) => `Line ${index}`).join('\n')
  }

  for (const [name, message] of Object.entries(messages)) {
    await step(name, async () => {
      const canvas = await mount(<Notification notification={createNotification({ message })} onDismiss={fn()} />)
      const element = canvas.getByText(/^(A very|x|Line)/)
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight)

      await expect(element.clientHeight).toBe(lineHeight * 4)
      await expect(element.scrollHeight).toBeGreaterThan(element.clientHeight)
    })
  }
})

Tests.test('should show a message with two lines in full', async ({ mount }) => {
  const canvas = await mount(
    <Notification notification={createNotification({ message: 'First line\nSecond line' })} onDismiss={fn()} />
  )
  const element = canvas.getByText(/First line/)
  const lineHeight = parseFloat(getComputedStyle(element).lineHeight)

  await expect(element.clientHeight).toBe(lineHeight * 2)
  await expect(element.scrollHeight).toBe(element.clientHeight)
  await expect(element.scrollWidth).toBe(element.clientWidth)
})

Tests.test('should use the translated labels', async ({ mount }) => {
  const labels = {
    dismissNotification: 'Schließen',
    moreNotifications: (count: number) => `${count} weitere`
  }
  const canvas = await mount(
    <LabelsProvider labels={labels}>
      <Notification notification={createNotification()} waitingCount={2} onDismiss={fn()} />
    </LabelsProvider>
  )

  await expect(canvas.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  await expect(canvas.getByText('2 weitere')).toBeInTheDocument()
})
