import { ReactNode } from 'react'
import { DefaultTheme, ThemeProvider } from 'styled-components'
import GlobalStyle from './GlobalStyle'
import defaultTheme from './theme'

type Props = {
  children: ReactNode
  /** An extended theme for the app's own styles. The components here always use the default one */
  theme?: DefaultTheme
}

const StyleProvider = ({ children, theme = defaultTheme as DefaultTheme }: Props) => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      {children}
    </ThemeProvider>
  )
}

export default StyleProvider
