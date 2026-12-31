import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, type TestProjectInlineConfiguration } from 'vitest/config'

/** Every story and the tests attached to them, shown in one of the palettes */
const createStorybookProject = (palette: 'dark' | 'light'): TestProjectInlineConfiguration => ({
  plugins: [
    storybookTest({
      configDir: '.storybook',
      initialGlobals: { palette }
    })
  ],
  test: {
    name: palette,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }]
    }
  }
})

export default defineConfig({
  test: {
    projects: [
      createStorybookProject('dark'),
      createStorybookProject('light'),
      {
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./vitest.setup.ts'],
          clearMocks: true
        }
      }
    ]
  }
})
