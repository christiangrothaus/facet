import preview from '../../../.storybook/preview'
import Button from '../Button'
import { Page } from './Page'

const meta = preview.meta({
  title: 'Layout/Page',
  component: Page,
  args: {
    children: (
      <>
        <Page.Header title="Documents">
          <Button>Create</Button>
        </Page.Header>
        <p>Content</p>
      </>
    )
  }
})

export const Default = meta.story()
