import { ComponentProps, useState } from 'react'
import { expect, fn, screen, spyOn } from 'storybook/test'
import { OverlayFrame } from '../../../../.storybook/OverlayFrame'
import preview from '../../../../.storybook/preview'
import { TEST_PARAMETERS, waitUntilStill } from '../../../../.storybook/test-utils'
import LabelsProvider from '../../../providers/LabelsProvider'
import Input from '../Input'

const ColorInputExample = ({ value, alpha, ...props }: ComponentProps<typeof Input.Color>) => {
  const [currentValue, setCurrentValue] = useState(value)
  const [currentAlpha, setCurrentAlpha] = useState(alpha)

  return (
    <Input.Color
      {...props}
      value={currentValue}
      onChange={setCurrentValue}
      alpha={currentAlpha}
      onAlphaChange={alpha === undefined ? undefined : setCurrentAlpha}
    />
  )
}

const meta = preview.meta({
  title: 'Inputs/Input.Color',
  component: Input.Color,
  args: {
    label: 'Color',
    value: '#1b87d6',
    onChange: () => {}
  },
  render: (args) => <ColorInputExample key={`${args.value} ${args.alpha}`} {...args} />
})

export const Default = meta.story()

export const WithAlpha = meta.story({ args: { alpha: 80 } })

export const Disabled = meta.story({ args: { disabled: true } })

export const Open = WithAlpha.extend({
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <OverlayFrame height="26rem">
        <Story />
      </OverlayFrame>
    )
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByTestId('color-input-trigger'))
    const picker = await screen.findByRole('dialog')
    await waitUntilStill(picker.firstElementChild as HTMLElement)
  }
})

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

Tests.test('should name the picker after the input', async ({ mount, step, userEvent }) => {
  const inputs = [
    {
      props: { label: 'Fill' },
      name: 'Fill'
    },
    {
      props: { 'aria-label': 'Fill' },
      name: 'Fill: #1B87D6'
    },
    {
      props: {},
      name: '#1B87D6'
    }
  ]

  for (const { props, name } of inputs) {
    await step(name, async () => {
      const canvas = await mount(<Input.Color value="#1b87d6" onChange={fn()} {...props} />)

      await userEvent.click(canvas.getByTestId('color-input-trigger'))

      await expect(await screen.findByRole('dialog', { name })).toBeInTheDocument()
    })
  }
})

Tests.test('should name the controls of the picker in English or translated', async ({ mount, userEvent, step }) => {
  const german = {
    saturationAndBrightness: 'Sättigung und Helligkeit',
    saturationAndBrightnessValue: (saturation: number, brightness: number) => `S ${saturation}, H ${brightness}`,
    hue: 'Farbton',
    alpha: 'Deckkraft',
    alphaPercentage: 'Deckkraft in Prozent',
    hexColor: 'Hex-Farbe',
    copyHexCode: 'Hex-Code kopieren',
    useColor: (hex: string) => `${hex} verwenden`
  }
  const cases = [
    {
      labels: {},
      sliders: ['Saturation and brightness', 'Hue', 'Alpha'],
      valueText: 'Saturation 100%, brightness 100%',
      fields: ['Hex color', 'Alpha percentage'],
      copy: 'Copy hex code',
      preset: /^Use #[0-9A-F]{6}$/
    },
    {
      labels: german,
      sliders: ['Sättigung und Helligkeit', 'Farbton', 'Deckkraft'],
      valueText: 'S 100, H 100',
      fields: ['Hex-Farbe', 'Deckkraft in Prozent'],
      copy: 'Hex-Code kopieren',
      preset: /^#[0-9A-F]{6} verwenden$/
    }
  ]

  for (const { labels, sliders, valueText, fields, copy, preset } of cases) {
    await step(copy, async () => {
      const canvas = await mount(
        <LabelsProvider labels={labels}>
          <Input.Color label="Fill" value="#ff0000" onChange={fn()} alpha={50} onAlphaChange={fn()} />
        </LabelsProvider>
      )

      await userEvent.click(canvas.getByTestId('color-input-trigger'))

      for (const name of sliders) await expect(await screen.findByRole('slider', { name })).toBeInTheDocument()
      await expect(screen.getByRole('slider', { name: sliders[0] })).toHaveAttribute('aria-valuetext', valueText)
      for (const name of fields) await expect(screen.getByRole('textbox', { name })).toBeInTheDocument()
      await expect(screen.getByRole('button', { name: copy })).toBeInTheDocument()
      await expect(screen.getAllByRole('button', { name: preset }).length).toBeGreaterThan(0)
    })
  }
})

Tests.test('should confirm copying with the translated labels', async ({ mount, userEvent }) => {
  spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
  const labels = {
    copied: 'Kopiert!',
    copiedHexCode: 'Hex-Code kopiert'
  }
  const canvas = await mount(
    <LabelsProvider labels={labels}>
      <Input.Color label="Fill" value="#ff0000" onChange={fn()} />
    </LabelsProvider>
  )
  await userEvent.click(canvas.getByTestId('color-input-trigger'))

  await userEvent.click(await screen.findByRole('button', { name: 'Copy hex code' }))

  const copied = await screen.findByRole('button', { name: 'Hex-Code kopiert' })
  // The click closed the tooltip
  await userEvent.unhover(copied)
  await userEvent.hover(copied)

  await expect(await screen.findByText('Kopiert!')).toBeInTheDocument()
})
