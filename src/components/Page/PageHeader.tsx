import { StyledPageHeader } from './Page.styles'

type PageHeaderProps = {
  title?: string
  children?: React.ReactNode
}

export const PageHeader = ({ title, children }: PageHeaderProps) => {
  return (
    <StyledPageHeader>
      {title && <h1>{title}</h1>}
      {children}
    </StyledPageHeader>
  )
}
