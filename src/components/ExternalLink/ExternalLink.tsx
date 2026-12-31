import { MouseEvent } from 'react'
import { StyledExternalLink } from './ExternalLink.styles'

export type ExternalLinkProps = {
  href: string
  /** Opens the link instead of the browser, e.g. in a desktop app. Not used for `mailto:` links */
  onOpen?: (href: string) => void
  children?: React.ReactNode
}

const MIDDLE_BUTTON = 1

const ExternalLink = ({ href, onOpen, children }: ExternalLinkProps) => {
  const isMailTo = href.startsWith('mailto:')

  if (onOpen && !isMailTo) {
    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault()
      onOpen(href)
    }

    // A middle click sends no click event, and a right click sends this one too
    const handleAuxClick = (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button === MIDDLE_BUTTON) handleClick(event)
    }

    return (
      <StyledExternalLink href={href} onClick={handleClick} onAuxClick={handleAuxClick}>
        {children}
      </StyledExternalLink>
    )
  }

  return (
    <StyledExternalLink href={href} target={isMailTo ? undefined : '_blank'} rel={isMailTo ? undefined : 'noreferrer'}>
      {children}
    </StyledExternalLink>
  )
}

export default ExternalLink
