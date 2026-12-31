import { render, RenderOptions } from '@testing-library/react'
import { ReactElement } from 'react'
import { StyleProvider } from './styles'

const customRender = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
  render(ui, {
    wrapper: StyleProvider,
    ...options
  })

export { customRender as render }
