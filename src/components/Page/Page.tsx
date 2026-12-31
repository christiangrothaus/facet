import { StyledPage } from './Page.styles'
import { PageHeader } from './PageHeader'

type PageProps = {
  children: React.ReactNode
  className?: string
  /** Removes bottom padding so a scrolling child clips at the window edge instead of above it */
  flushBottom?: boolean
}

export const Page = ({ children, className, flushBottom }: PageProps) => {
  return (
    <StyledPage className={className} $flushBottom={flushBottom}>
      {children}
    </StyledPage>
  )
}

Page.Header = PageHeader
