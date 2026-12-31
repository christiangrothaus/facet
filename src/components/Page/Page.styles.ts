import styled from 'styled-components'
import { PAGE_GAP, PAGE_HEADER_VERTICAL_PADDING, PAGE_PADDING, space, theme } from '../../styles'

export const StyledPage = styled.div<{ $flushBottom?: boolean }>`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  gap: ${space(PAGE_GAP)};
  padding: ${space(PAGE_PADDING)};
  padding-top: ${space(PAGE_HEADER_VERTICAL_PADDING)};
  padding-bottom: ${({ $flushBottom }) => ($flushBottom ? 0 : space(4))};
  overflow: hidden;
  min-height: 100%;
`

export const StyledPageHeader = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: ${space(4)};
  border-bottom: 1px solid ${theme.colors.borderSubtle};
  /* Bleed past StyledPage's horizontal padding so the border spans the full width */
  margin-inline: -${space(PAGE_PADDING)};
  padding-inline: ${space(PAGE_PADDING)};
  padding-bottom: ${space(PAGE_HEADER_VERTICAL_PADDING)};

  & > h1 {
    flex-shrink: 0;
    white-space: nowrap;
  }
`
