import styled, { css } from 'styled-components'
import { menuItem, space, theme } from '../../styles'
import Divider from '../Divider'

export const StyledMenuItem = styled.button<{
  $danger: boolean
  $isChecked: boolean
}>`
  ${menuItem}

  & > svg {
    flex-shrink: 0;
  }

  /* Selected rows are accent colored, matching their check mark */
  ${({ $isChecked }) =>
    $isChecked &&
    css`
      color: ${theme.colors.accent[60]};
    `}

  ${({ $danger }) =>
    $danger &&
    css`
      color: ${theme.colors.danger[60]};

      &:hover:not(:disabled, [aria-disabled='true']) {
        background-color: ${theme.colors.danger[40]};
        color: ${theme.colors.onDanger};
      }
    `}
`

export const MenuItemLabel = styled.span`
  display: flex;
  flex-grow: 1;
  align-items: center;
  gap: ${space(2)};
  min-width: 0;
`

export const MenuItemCheck = styled.span<{ $isChecked: boolean }>`
  display: flex;
  flex-shrink: 0;
  opacity: ${({ $isChecked }) => ($isChecked ? 1 : 0)};
`

// A non-interactive title at the top of a menu, e.g. the name of the item the menu acts on
export const MenuHeader = styled.div`
  max-width: 16rem;
  padding: ${space(1)} ${space(2)};
  overflow: hidden;
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  cursor: default;
  user-select: none;
`

export const MenuDivider = styled(Divider).attrs({ role: 'separator' })`
  margin: ${space(1)} 0;
`
