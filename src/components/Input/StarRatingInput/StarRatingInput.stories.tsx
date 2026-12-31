import { expect, fireEvent, fn } from 'storybook/test'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS } from '../../../../.storybook/test-utils'
import { Stateful } from '../../../../.storybook/Stateful'
import LabelsProvider from '../../../providers/LabelsProvider'
import Input from '../Input'

const meta = preview.meta({
  title: 'Inputs/Input.StarRating',
  component: Input.StarRating,
  args: {
    value: 3,
    max: 5,
    'aria-label': 'Rating',
    onChange: () => {}
  },
  render: ({ value, ...args }) => (
    <Stateful key={value} initial={value}>
      {(current, setCurrent) => <Input.StarRating {...args} value={current} onChange={setCurrent} />}
    </Stateful>
  )
})

export const Default = meta.story()

export const Empty = meta.story({ args: { value: 0 } })

export const WithLabel = meta.story({
  args: {
    label: 'Rating',
    'aria-label': undefined
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should render one radio per star in a named group', async ({ mount }) => {
  const canvas = await mount(<Input.StarRating value={0} onChange={fn()} max={5} aria-label="Rating" />)

  await expect(canvas.getByRole('radiogroup', { name: 'Rating' })).toBeInTheDocument()
  await expect(canvas.getAllByRole('radio')).toHaveLength(5)
})

Tests.test('should mark the selected star as checked and make it the only tab stop', async ({ mount }) => {
  const canvas = await mount(<Input.StarRating value={3} onChange={fn()} max={5} />)

  await expect(canvas.getByRole('radio', { name: '3 stars' })).toHaveAttribute('aria-checked', 'true')
  await expect(canvas.getByRole('radio', { name: '3 stars' })).toHaveAttribute('tabindex', '0')
  await expect(canvas.getByRole('radio', { name: '1 star' })).toHaveAttribute('tabindex', '-1')
})

Tests.test('should make the first star the tab stop before a rating is chosen', async ({ mount }) => {
  const canvas = await mount(<Input.StarRating value={0} onChange={fn()} max={5} />)

  await expect(canvas.getByRole('radio', { name: '1 star' })).toHaveAttribute('tabindex', '0')
})

Tests.test('should change the rating when clicking a star', async ({ mount, userEvent }) => {
  const onChange = fn()
  const canvas = await mount(<Input.StarRating value={0} onChange={onChange} max={5} />)

  await userEvent.click(canvas.getByRole('radio', { name: '2 stars' }))

  await expect(onChange).toHaveBeenCalledWith(2)
})

Tests.test('should move the rating with the arrow keys within bounds', async ({ mount }) => {
  const onChange = fn()
  const canvas = await mount(<Input.StarRating value={5} onChange={onChange} max={5} />)
  const star = canvas.getByRole('radio', { name: '5 stars' })

  await fireEvent.keyDown(star, { key: 'ArrowRight' })
  await expect(onChange).toHaveBeenLastCalledWith(5)

  await fireEvent.keyDown(star, { key: 'ArrowLeft' })
  await expect(onChange).toHaveBeenLastCalledWith(4)

  await fireEvent.keyDown(star, { key: 'Home' })
  await expect(onChange).toHaveBeenLastCalledWith(1)
})

Tests.test('should select the focused star with the first arrow press before a rating is chosen', async ({ mount }) => {
  const onChange = fn()
  const canvas = await mount(<Input.StarRating value={0} onChange={onChange} max={5} />)
  const star = canvas.getByRole('radio', { name: '1 star' })

  await fireEvent.keyDown(star, { key: 'ArrowRight' })
  await expect(onChange).toHaveBeenLastCalledWith(1)

  await fireEvent.keyDown(star, { key: 'ArrowLeft' })
  await expect(onChange).toHaveBeenLastCalledWith(1)
})

Tests.test('should show its label above the stars, which keep their own names', async ({ mount }) => {
  const canvas = await mount(<Input.StarRating label="Rating" value={3} onChange={fn()} max={5} />)
  const firstStar = canvas.getByRole('radio', { name: '1 star' }).getBoundingClientRect()
  const lastStar = canvas.getByRole('radio', { name: '5 stars' }).getBoundingClientRect()

  await expect(canvas.getByRole('radiogroup', { name: 'Rating' })).toBeInTheDocument()
  await expect(canvas.getByText('Rating').getBoundingClientRect().bottom).toBeLessThanOrEqual(firstStar.top)
  await expect(lastStar.top).toBe(firstStar.top)
})

Tests.test('should give its name to the stars', async ({ mount }) => {
  const canvas = await mount(<Input.StarRating name="rating" value={3} onChange={fn()} max={2} />)

  for (const star of canvas.getAllByRole('radio')) await expect(star).toHaveAttribute('name', 'rating')
})

Tests.test('should name the stars with the translated label', async ({ mount }) => {
  const canvas = await mount(
    <LabelsProvider labels={{ stars: (count) => `${count} von 5 Sternen` }}>
      <Input.StarRating value={0} onChange={fn()} max={5} aria-label="Rating" />
    </LabelsProvider>
  )

  await expect(canvas.getByRole('radio', { name: '2 von 5 Sternen' })).toBeInTheDocument()
})
