import { EllipsisVerticalIcon } from 'lucide-react'
import styled from 'styled-components'
import { theme, transition } from '../../styles'
import Dropdown from '../Dropdown'

export const EllipsisTrigger = styled(Dropdown).attrs({ variant: 'ghost' })`
  color: ${theme.colors.neutral[50]};

  &:hover {
    color: ${theme.colors.neutral[80]};
  }
`

export const EllipsisIcon = styled(EllipsisVerticalIcon)`
  color: inherit;
  ${transition(150)}
`
