import { expect, fn, spyOn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../.storybook/test-utils'
import Button from '../Button'
import { Stateful } from '../../../.storybook/Stateful'
import ErrorBoundary, { ErrorBoundaryProps } from './ErrorBoundary'

const meta = preview.meta({
  title: 'Feedback/ErrorBoundary',
  component: ErrorBoundary,
  args: {
    onError: fn(),
    fallback: ({ error, resetError }) => (
      <>
        <p>{String(error)}</p>
        <Button onClick={resetError}>Try Again</Button>
      </>
    )
  }
})

const Failing = (): JSX.Element => {
  throw new Error('Something went wrong')
}

export const Default = meta.story({
  render: (args) => (
    <Stateful initial={false}>
      {(isFailing, setIsFailing) => (
        <ErrorBoundary
          {...args}
          fallback={(props) =>
            args.fallback({
              ...props,
              resetError: () => {
                setIsFailing(false)
                props.resetError()
              }
            })
          }
        >
          {isFailing ? <Failing /> : <Button onClick={() => setIsFailing(true)}>Throw an Error</Button>}
        </ErrorBoundary>
      )}
    </Stateful>
  )
})

const RetryFallback = ({ resetError }: Parameters<ErrorBoundaryProps['fallback']>[0]) => (
  <button type="button" onClick={resetError}>
    Try again
  </button>
)

/** Fails until `recover` is called */
const createThrower = () => {
  let shouldThrow = true

  return {
    recover: () => {
      shouldThrow = false
    },
    Thrower: () => {
      if (shouldThrow) throw new Error('Render failed')
      return <span>Recovered</span>
    }
  }
}

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS,
  // React logs the errors that the tests throw
  beforeEach: () => {
    spyOn(console, 'error').mockImplementation(() => {})
  }
})

Tests.test('should pass the error to onError and render the fallback', async ({ mount }) => {
  const onError = fn()
  const { Thrower } = createThrower()
  const canvas = await mount(
    <ErrorBoundary fallback={RetryFallback} onError={onError}>
      <Thrower />
    </ErrorBoundary>
  )

  await expect(canvas.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  await expect(onError).toHaveBeenCalledWith(
    expect.objectContaining({ message: 'Render failed' }),
    expect.objectContaining({ componentStack: expect.stringContaining('Thrower') })
  )
})

Tests.test('should render the children again after resetError', async ({ mount, userEvent }) => {
  const { Thrower, recover } = createThrower()
  const canvas = await mount(
    <ErrorBoundary fallback={RetryFallback}>
      <Thrower />
    </ErrorBoundary>
  )

  recover()
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))

  await expect(canvas.getByText('Recovered')).toBeInTheDocument()
})
