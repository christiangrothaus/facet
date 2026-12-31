import { Component, ErrorInfo, ReactElement, ReactNode } from 'react'

type FallbackProps = {
  error: unknown
  resetError: () => void
}

export type FallbackRender = (props: FallbackProps) => ReactElement

export type ErrorBoundaryProps = {
  fallback: FallbackRender
  /** For reporting the error */
  onError?: (error: unknown, errorInfo: ErrorInfo) => void
  children?: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
  error: unknown
}

/** Passes render errors to `onError` and shows `fallback`, which can call `resetError` to render the children again */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: undefined
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: unknown, errorInfo: ErrorInfo) {
    this.props.onError?.(error, errorInfo)
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: undefined
    })
  }

  render() {
    if (this.state.hasError) {
      const Fallback = this.props.fallback
      return <Fallback error={this.state.error} resetError={this.resetError} />
    }

    return this.props.children
  }
}
