import { CheckIcon, createLucideIcon, LucideIcon, XIcon } from 'lucide-react'
import { useIsPresent } from 'motion/react'
import { FocusEvent, MouseEvent, useEffect, useRef, useState } from 'react'
import {
  NOTIFICATION_ANIMATION_DURATION_S,
  NOTIFICATION_ANIMATION_OFFSET_PX,
  NOTIFICATION_ANIMATION_SCALE
} from '../../constants/notifications'
import { useLabels } from '../../providers/LabelsProvider'
import {
  NotificationActionButton,
  NotificationCloseButton,
  NotificationDivider,
  NotificationHiddenText,
  NotificationIcon,
  NotificationMessage,
  NotificationType,
  NotificationWaitingCount,
  StyledNotification
} from './Notification.styles'

const ICON_SIZE = 16
const ICON_STROKE_WIDTH = 3

/** Lucide only has exclamation marks inside a shape */
const ExclamationIcon = createLucideIcon('exclamation', [
  [
    'path',
    {
      d: 'M12 4v10',
      key: 'line'
    }
  ],
  [
    'path',
    {
      d: 'M12 20h.01',
      key: 'dot'
    }
  ]
])

const ICONS: Record<NotificationType, LucideIcon> = {
  success: CheckIcon,
  error: ExclamationIcon
}

export type NotificationProps = {
  notification: {
    id: string
    message: string
    type: NotificationType
    /** How long it stays visible, in milliseconds. Without it, it stays until it is closed */
    duration?: number
  }
  /** A button for what the user can do about it. Clicking it also dismisses the notification */
  action?: {
    label: string
    onClick: () => void
  }
  /** How many other notifications wait behind this one */
  waitingCount?: number
  /** Called when its time is over or the user closes it. The parent then has to remove it */
  onDismiss: (id: string) => void
}

const Notification = ({ notification, action, waitingCount = 0, onDismiss }: NotificationProps) => {
  const { id, message, type, duration } = notification
  const labels = useLabels()

  // A new callback must not restart the timer
  const onDismissRef = useRef(onDismiss)
  onDismissRef.current = onDismiss

  const rootRef = useRef<HTMLDivElement>(null)
  const isPresent = useIsPresent()
  const [isHovered, setIsHovered] = useState(false)
  const [isFocusInside, setIsFocusInside] = useState(false)
  const isPaused = isHovered || isFocusInside
  // Time left before the notification closes, reduced every time the timer is paused
  const remainingRef = useRef(duration)
  // A second click before the parent removes it must not run the action again
  const hasRunActionRef = useRef(false)

  useEffect(() => {
    if (isPaused || remainingRef.current === undefined) {
      return
    }

    const remaining = remainingRef.current
    const startedAt = Date.now()
    const timeout = setTimeout(() => {
      onDismissRef.current(id)
    }, remaining)

    return () => {
      clearTimeout(timeout)
      remainingRef.current = remaining - (Date.now() - startedAt)
    }
  }, [id, isPaused])

  const hasAction = action !== undefined

  // React sends no blur when the focused action is removed
  useEffect(() => {
    setIsFocusInside(rootRef.current?.contains(document.activeElement) ?? false)
  }, [hasAction])

  const dismiss = () => {
    onDismiss(id)
  }

  const handleCloseClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    dismiss()
  }

  const handleActionClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()

    if (hasRunActionRef.current) {
      return
    }

    hasRunActionRef.current = true
    action?.onClick()
    dismiss()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    setIsFocusInside(event.currentTarget.contains(event.relatedTarget))
  }

  const Icon = ICONS[type]

  return (
    <StyledNotification
      ref={rootRef}
      $type={type}
      data-testid="notification"
      role={type === 'error' ? 'alert' : 'status'}
      onClick={dismiss}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusInside(true)}
      onBlur={handleBlur}
      // While exiting, the notification ignores clicks
      style={{ pointerEvents: isPresent ? undefined : 'none' }}
      layout="position"
      initial={{
        opacity: 0,
        y: NOTIFICATION_ANIMATION_OFFSET_PX,
        scale: NOTIFICATION_ANIMATION_SCALE
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1
      }}
      exit={{
        opacity: 0,
        scale: NOTIFICATION_ANIMATION_SCALE
      }}
      transition={{ duration: NOTIFICATION_ANIMATION_DURATION_S }}
    >
      <NotificationIcon data-testid={`notification-icon-${type}`}>
        <Icon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      </NotificationIcon>
      <NotificationMessage>{message}</NotificationMessage>
      {waitingCount > 0 && (
        <NotificationWaitingCount>
          <span aria-hidden="true">+{waitingCount}</span>
          <NotificationHiddenText>{labels.moreNotifications(waitingCount)}</NotificationHiddenText>
        </NotificationWaitingCount>
      )}
      {action && (
        <>
          <NotificationDivider />
          <NotificationActionButton type="button" onClick={handleActionClick}>
            {action.label}
          </NotificationActionButton>
        </>
      )}
      <NotificationCloseButton type="button" aria-label={labels.dismissNotification} onClick={handleCloseClick}>
        <XIcon size={ICON_SIZE} aria-hidden="true" />
      </NotificationCloseButton>
    </StyledNotification>
  )
}

export default Notification
