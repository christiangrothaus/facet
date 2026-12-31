import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'
import isChromatic from 'chromatic/isChromatic'
import { MotionGlobalConfig } from 'motion/react'
import { useLayoutEffect } from 'react'
import { StyleProvider } from '../src'
import tokens from '../src/styles/tokens.css?raw'
import './preview.css'

type Palette = 'system' | 'light' | 'dark'

/** What the tokens' `prefers-color-scheme: light` condition becomes, to show a palette whatever the system uses */
const LIGHT_PALETTE_CONDITIONS: Record<Palette, string> = {
  system: '(prefers-color-scheme: light)',
  light: 'all',
  dark: 'not all'
}

const applyPalette = (palette: Palette) => {
  const style = document.getElementById('tokens') ?? document.head.appendChild(document.createElement('style'))
  style.id = 'tokens'
  style.textContent = tokens.replace('(prefers-color-scheme: light)', LIGHT_PALETTE_CONDITIONS[palette])
  document.documentElement.style.colorScheme = palette === 'system' ? '' : palette
}

// Chromatic only pauses CSS animations
MotionGlobalConfig.skipAnimations = isChromatic()

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ['autodocs'],
  parameters: {
    // The page background comes from the tokens
    backgrounds: { disable: true },
    controls: { expanded: true },
    a11y: { test: 'error' },
    chromatic: {
      modes: {
        light: { palette: 'light' },
        dark: { palette: 'dark' }
      }
    }
  },
  globalTypes: {
    palette: {
      description: 'Color palette',
      toolbar: {
        title: 'Palette',
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          {
            value: 'system',
            title: 'System'
          },
          {
            value: 'light',
            title: 'Light'
          },
          {
            value: 'dark',
            title: 'Dark'
          }
        ]
      }
    }
  },
  initialGlobals: { palette: 'dark' },
  decorators: [
    (Story, { globals }) => {
      const palette = globals.palette as Palette

      useLayoutEffect(() => applyPalette(palette), [palette])

      return (
        <StyleProvider>
          <Story />
        </StyleProvider>
      )
    }
  ]
})
