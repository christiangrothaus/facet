import { ReactNode } from 'react'
import { NoticeBody, NoticeContent, NoticeHeading, NoticeVariant, StyledNotice } from './Notice.styles'

type NoticeProps = {
  icon?: ReactNode
  variant?: NoticeVariant
  /**
   * Renders as a control-height pill that cuts its text off with an ellipsis, for headers and toolbars.
   * Pass `title` with it so the full text is still available on hover.
   */
  singleLine?: boolean
  title?: string
  /** Shown above the text, which gets quieter. For longer notices */
  heading?: string
  children?: ReactNode
  className?: string
  'data-testid'?: string
}

/** A tinted callout with an icon, for information that should be noticed but doesn't block anything */
export const Notice = ({
  icon,
  variant = 'warning',
  singleLine = false,
  title,
  heading,
  children,
  className,
  'data-testid': dataTestId
}: NoticeProps) => {
  return (
    <StyledNotice
      role="note"
      $variant={variant}
      $singleLine={singleLine}
      title={title}
      className={className}
      data-testid={dataTestId}
    >
      {icon}
      <NoticeContent $singleLine={singleLine}>
        {heading ? (
          <>
            <NoticeHeading>{heading}</NoticeHeading>
            <NoticeBody>{children}</NoticeBody>
          </>
        ) : (
          children
        )}
      </NoticeContent>
    </StyledNotice>
  )
}
