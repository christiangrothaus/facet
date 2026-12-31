import { CopyIcon, Trash2Icon } from 'lucide-react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import Dropdown from '../Dropdown'
import MenuItem from './MenuItem'

const meta = preview.meta({
  title: 'Overlays/MenuItem',
  component: MenuItem,
  args: {
    children: 'Duplicate',
    onClick: fn()
  }
})

export const Default = meta.story()

export const WithIcon = meta.story({ args: { icon: <CopyIcon size={16} /> } })

export const Checked = meta.story({
  args: {
    checked: true,
    children: 'Sort by Name'
  }
})

export const Danger = meta.story({
  args: {
    danger: true,
    icon: <Trash2Icon size={16} />,
    children: 'Delete'
  }
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should close the dropdown after a click', async ({ mount, userEvent }) => {
  const onClick = fn()
  const canvas = await mount(
    <Dropdown title="Options">
      Open
      <MenuItem onClick={onClick}>Duplicate</MenuItem>
    </Dropdown>
  )

  await userEvent.click(canvas.getByRole('button', { name: 'Options' }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Duplicate' }))

  await expect(onClick).toHaveBeenCalled()
  await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Duplicate' })).not.toBeInTheDocument())
})

Tests.test('should stay open when closeOnClick is off', async ({ mount, userEvent }) => {
  const canvas = await mount(
    <Dropdown title="Options">
      Open
      <MenuItem role="menuitemcheckbox" checked={false} closeOnClick={false}>
        Favorites only
      </MenuItem>
    </Dropdown>
  )
  const trigger = canvas.getByRole('button', { name: 'Options' })

  await userEvent.click(trigger)
  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Favorites only' }))

  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(screen.getByRole('menuitemcheckbox', { name: 'Favorites only' })).toHaveAttribute(
    'aria-checked',
    'false'
  )
})
