import styled from 'styled-components'
import { space, theme } from '../../styles'

export const DropdownPopover = styled.div`
  overflow: hidden;
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.md};
  box-shadow: ${theme.shadows.popover};
`

// Shared by every dropdown menu (action menus, filters, select options)
export const DropdownContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(0.5)};
  max-height: 20rem;
  overflow-y: auto;
  padding: ${space(1)};
  background-color: ${theme.colors.surfaceRaised};
`
