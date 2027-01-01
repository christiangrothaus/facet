import styled, { css } from 'styled-components'
import { alpha, space, theme } from '../../styles'

export type NoticeVariant = 'warning' | 'danger' | 'accent'

const VARIANT_COLORS: Record<
  NoticeVariant,
  {
    tint: string
    text: string
  }
> = {
  warning: {
    tint: theme.colors.warning[40],
    text: theme.colors.warning[60]
  },
  danger: {
    tint: theme.colors.danger[40],
    text: theme.colors.danger[60]
  },
  accent: {
    tint: theme.colors.accent[40],
    text: theme.colors.accent[60]
  }
}

// A quiet tinted callout rather than a loud alert: for standing facts and things to look at, not errors that block
export const StyledNotice = styled.div<{
  $variant: NoticeVariant
  $singleLine: boolean
}>`
  display: flex;
  align-items: flex-start;
  gap: ${space(2)};
  min-width: 0;
  padding: ${space(2)} ${space(3)};
  border: 1px solid ${({ $variant }) => alpha(VARIANT_COLORS[$variant].tint, 35)};
  border-radius: ${theme.radii.md};
  /* The tint lies on the surface color, so that a gray page doesn't dull it */
  background-color: ${theme.colors.surface};
  background-image: ${({ $variant }) => {
    const tint = alpha(VARIANT_COLORS[$variant].tint, 10)

    return `linear-gradient(${tint}, ${tint})`
  }};
  color: ${({ $variant }) => VARIANT_COLORS[$variant].text};
  font-size: ${theme.fontSizes.xs[0]};
  line-height: ${theme.fontSizes.xs[1]};
  font-weight: 500;

  /* One line tall, so the icon is centered on the first line of text */
  & > svg {
    flex-shrink: 0;
    height: 1lh;
  }

  ${({ $singleLine }) =>
    $singleLine &&
    css`
      align-items: center;
      height: ${theme.sizes.control};
      padding-block: 0;
      border-radius: ${theme.radii.full};
      user-select: none;
    `}
`

export const NoticeContent = styled.div<{ $singleLine: boolean }>`
  min-width: 0;
  user-select: text;

  ${({ $singleLine }) =>
    $singleLine &&
    css`
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      user-select: none;
    `}
`

export const NoticeHeading = styled.p`
  color: ${theme.colors.neutral[80]};
  font-weight: 600;
`

// Line height leaves room for key caps, which are taller than the text around them
export const NoticeBody = styled.div`
  margin-top: ${space(1)};
  color: ${theme.colors.neutral[60]};
  font-weight: 400;
  line-height: 1.75rem;
`
