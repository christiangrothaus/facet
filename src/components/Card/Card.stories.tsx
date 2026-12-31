import { DownloadIcon, FolderOpenIcon, PlayIcon } from 'lucide-react'
import preview from '../../../.storybook/preview'
import Card from './Card'

const meta = preview.meta({
  title: 'Layout/Card',
  component: Card,
  args: {
    icon: <DownloadIcon size={20} />,
    title: 'Download',
    children: 'Get the latest version.'
  }
})

export const Default = meta.story()

export const Steps = meta.story({
  render: () => (
    <ol
      style={{
        display: 'flex',
        gap: '1rem',
        margin: 0,
        padding: 0,
        listStyle: 'none'
      }}
    >
      <Card as="li" label="01" icon={<DownloadIcon size={20} />} title="Download">
        Get the latest version.
      </Card>
      <Card as="li" label="02" icon={<FolderOpenIcon size={20} />} title="Unpack">
        Move it to a folder of your choice.
      </Card>
      <Card as="li" label="03" icon={<PlayIcon size={20} />} title="Start">
        Open the app from there.
      </Card>
    </ol>
  )
})
