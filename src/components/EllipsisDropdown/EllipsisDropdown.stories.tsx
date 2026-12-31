import { CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import MenuItem, { MenuDivider } from '../MenuItem'
import EllipsisDropdown from './EllipsisDropdown'

const meta = preview.meta({
  title: 'Overlays/EllipsisDropdown',
  component: EllipsisDropdown,
  args: {
    title: 'Options',
    children: (
      <>
        <MenuItem icon={<CopyIcon size={16} />}>Duplicate</MenuItem>
        <MenuItem icon={<PencilIcon size={16} />}>Rename</MenuItem>
        <MenuDivider />
        <MenuItem danger icon={<Trash2Icon size={16} />}>
          Delete
        </MenuItem>
      </>
    )
  }
})

export const Default = meta.story()

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should be a square button named after its title', async ({ mount }) => {
  const canvas = await mount(
    <EllipsisDropdown title="Options">
      <MenuItem>Rename</MenuItem>
    </EllipsisDropdown>
  )

  const { width, height } = canvas.getByRole('button', { name: 'Options' }).getBoundingClientRect()

  await expect(width).toBe(height)
})
