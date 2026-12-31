import { expect, fireEvent, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import ExternalLink from './ExternalLink'

const meta = preview.meta({
  title: 'Text/ExternalLink',
  component: ExternalLink,
  args: {
    href: 'https://example.com',
    children: 'Read the documentation'
  }
})

export const Default = meta.story()

/** Calls `onOpen` instead of opening a tab */
export const CustomOpen = meta.story({ args: { onOpen: fn() } })

const URL = 'https://example.com'

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS,
  // The browser would leave the page or open another app
  beforeEach: () => {
    const preventNavigation = (event: Event) => event.preventDefault()
    window.addEventListener('click', preventNavigation)

    return () => window.removeEventListener('click', preventNavigation)
  }
})

Tests.test('should be a link to a new tab without onOpen', async ({ mount }) => {
  const canvas = await mount(<ExternalLink href={URL}>Example</ExternalLink>)

  const anchor = canvas.getByRole('link', { name: 'Example' })

  await expect(anchor).toHaveAttribute('href', URL)
  await expect(anchor).toHaveAttribute('target', '_blank')
})

Tests.test('should use onOpen to open the link', async ({ mount, userEvent }) => {
  const onOpen = fn()
  const canvas = await mount(
    <ExternalLink href={URL} onOpen={onOpen}>
      Example
    </ExternalLink>
  )

  await userEvent.click(canvas.getByText('Example'))

  await expect(onOpen).toHaveBeenCalledWith(URL)
})

Tests.test('should not use onOpen if the link is a mailto', async ({ mount, userEvent }) => {
  const onOpen = fn()
  const canvas = await mount(
    <ExternalLink href="mailto:someone@example.com" onOpen={onOpen}>
      Example
    </ExternalLink>
  )

  await userEvent.click(canvas.getByText('Example'))

  await expect(onOpen).not.toHaveBeenCalled()
})

Tests.test('should be reachable with Tab and call onOpen once with Enter', async ({ mount, userEvent }) => {
  const onOpen = fn()
  const canvas = await mount(
    <ExternalLink href={URL} onOpen={onOpen}>
      Example
    </ExternalLink>
  )

  await userEvent.tab()

  await expect(canvas.getByRole('link', { name: 'Example' })).toHaveFocus()

  await userEvent.keyboard('{Enter}')

  await expect(onOpen).toHaveBeenCalledTimes(1)
  await expect(onOpen).toHaveBeenCalledWith(URL)
})

Tests.test('should keep the browser from following the link with onOpen', async ({ mount, step }) => {
  const clicks = [
    {
      name: 'click',
      type: 'click',
      init: {}
    },
    {
      name: 'ctrl click',
      type: 'click',
      init: { ctrlKey: true }
    },
    {
      name: 'middle click',
      type: 'auxclick',
      init: { button: 1 }
    }
  ]

  for (const { name, type, init } of clicks) {
    await step(name, async () => {
      const onOpen = fn()
      const canvas = await mount(
        <ExternalLink href={URL} onOpen={onOpen}>
          Example
        </ExternalLink>
      )
      // Runs after React's handler, but before the listener on the window that always prevents the default
      const wasPrevented = fn()
      const recordPrevented = (event: Event) => wasPrevented(event.defaultPrevented)
      document.addEventListener(type, recordPrevented, { once: true })

      await fireEvent(
        canvas.getByRole('link'),
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          ...init
        })
      )

      await expect(wasPrevented).toHaveBeenCalledWith(true)
      await expect(onOpen).toHaveBeenCalledTimes(1)
    })
  }
})

Tests.test('should leave a right click to the browser', async ({ mount }) => {
  const onOpen = fn()
  const canvas = await mount(
    <ExternalLink href={URL} onOpen={onOpen}>
      Example
    </ExternalLink>
  )

  await fireEvent(
    canvas.getByRole('link'),
    new MouseEvent('auxclick', {
      bubbles: true,
      cancelable: true,
      button: 2
    })
  )

  await expect(onOpen).not.toHaveBeenCalled()
})
