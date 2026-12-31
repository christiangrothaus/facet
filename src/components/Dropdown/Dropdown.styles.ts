import styled from 'styled-components'
import { space, theme } from '../../styles'

export const DropdownPopover = styled.div`
  overflow: hidden;
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  box-shadow: 0 25px 50px -12px ${theme.colors.shadow};
`

// Shared by every dropdown menu (action menus, filters, select options)
export const DropdownContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(0.5)};
  max-height: 20rem;
  overflow-y: auto;
  padding: ${space(1)};
  background-color: ${theme.colors.neutral[10]};
`
