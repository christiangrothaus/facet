import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { alpha, focusRing, space, theme, transition } from '../../styles'

export type NotificationType = 'error' | 'success'

/** Side of the round close button */
const CLOSE_BUTTON_SIZE = '1.75rem'

/** Keeps a huge message from pushing the buttons off screen */
const MAX_MESSAGE_LINES = 4

/** The danger colors mixed into opaque ones, so that nothing behind the notification shows through */
const ERROR_SURFACE = `color-mix(in oklab, ${theme.colors.danger[20]} 60%, ${theme.colors.surfaceRaised})`
const ERROR_TEXT = `color-mix(in oklab, ${theme.colors.danger[80]} 60%, ${theme.colors.neutral[90]})`

const TYPE_STYLES: Record<NotificationType, ReturnType<typeof css>> = {
  success: css`
    --notification-icon: ${theme.colors.success[60]};
    --notification-action: ${theme.colors.accent[60]};
    color: ${theme.colors.neutral[90]};
    background-color: ${theme.colors.surfaceRaised};
    border-color: ${theme.colors.neutral[30]};
  `,
  error: css`
    --notification-icon: ${theme.colors.danger[70]};
    --notification-action: currentColor;
    color: ${ERROR_TEXT};
    background-color: ${ERROR_SURFACE};
    border-color: ${alpha(theme.colors.danger[40], 55)};
  `
}

export const StyledNotification = styled(motion.div)<{ $type: NotificationType }>`
  display: flex;
  align-items: center;
  gap: ${space(2.5)};
  width: fit-content;
  min-height: 2.5rem;
  max-width: 30rem;
  padding: ${space(1.25)} ${space(1.75)} ${space(1.25)} ${space(3.5)};
  border: 1px solid;
  border-radius: 1.25rem;
  box-shadow: 0 0.25rem 1rem ${theme.colors.shadow};
  cursor: pointer;
  ${({ $type }) => TYPE_STYLES[$type]}
`

export const NotificationIcon = styled.div`
  display: flex;
  flex-shrink: 0;
  color: var(--notification-icon);
`

export const NotificationMessage = styled.div`
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: ${MAX_MESSAGE_LINES};
  overflow: hidden;
  flex-grow: 1;
  min-width: 0;
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 500;
  white-space: pre-line;
  overflow-wrap: anywhere;
`

export const NotificationWaitingCount = styled.span`
  position: relative;
  flex-shrink: 0;
  padding: 0 ${space(1.5)};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: 1.25rem;
  font-weight: 600;
  background-color: ${alpha('currentColor', 12)};
  border-radius: ${theme.radii.full};
`

/** Text only for screen readers */
export const NotificationHiddenText = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`

export const NotificationDivider = styled.span`
  flex-shrink: 0;
  width: 1px;
  height: 1rem;
  background-color: ${alpha('currentColor', 25)};
`

export const NotificationActionButton = styled.button`
  flex-shrink: 0;
  min-height: 1.5rem;
  color: var(--notification-action);
  font-size: 0.8125rem;
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 600;
  white-space: nowrap;
  background: none;
  border-radius: ${theme.radii.sm};
  cursor: pointer;
  ${transition()}
  ${focusRing()}

  &:hover {
    text-decoration-line: underline;
    text-underline-offset: 2px;
  }
`

export const NotificationCloseButton = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${CLOSE_BUTTON_SIZE};
  height: ${CLOSE_BUTTON_SIZE};
  color: inherit;
  background: none;
  border-radius: ${theme.radii.full};
  cursor: pointer;
  ${transition()}
  ${focusRing()}

  &:hover {
    background-color: ${alpha('currentColor', 12)};
  }
`
