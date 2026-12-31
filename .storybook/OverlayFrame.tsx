import { ReactNode } from 'react'

type Props = {
  height: string
  children: ReactNode
}

/** Room for an open overlay, since a snapshot is cropped to the story. Modals and context menus render into its `root` id */
export const OverlayFrame = ({ height, children }: Props) => (
  <div
    id="root"
    style={{
      position: 'relative',
      height,
      padding: '3rem'
    }}
  >
    {children}
  </div>
)
