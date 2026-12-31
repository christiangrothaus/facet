import { ReactNode } from 'react'
import { StatusTone, StyledStatusPill } from './StatusPill.styles'

type StatusPillProps = {
  tone: StatusTone
  /** Replaces the dot with a spinner, e.g. while a check runs */
  pending?: boolean
  children?: ReactNode
  className?: string
  'data-testid'?: string
}

/** A small status label with a colored dot, for showing whether something is on, set up or working */
export const StatusPill = ({
  tone,
  pending = false,
  children,
  className,
  'data-testid': dataTestId
}: StatusPillProps) => {
  return (
    <StyledStatusPill $tone={tone} $pending={pending} className={className} data-testid={dataTestId}>
      {children}
    </StyledStatusPill>
  )
}
