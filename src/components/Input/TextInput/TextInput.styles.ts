import styled from 'styled-components'
import { inputBase, space, theme } from '../../../styles'

export const TextInputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(2)};
`

export const TextInputField = styled.div`
  position: relative;
`

export const TextInputPrepend = styled.div`
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 ${space(2)};
  color: ${theme.colors.textMuted};
  pointer-events: none;
`

export const StyledTextInput = styled.input`
  ${inputBase}
`
