import { defineMain } from '@storybook/react-vite/node'
import { mergeConfig, type UserConfig } from 'vite'

/** Build warnings about the code of dependencies, which can't be fixed here */
const IGNORED_WARNINGS = ['MODULE_LEVEL_DIRECTIVE', 'INEFFECTIVE_CHUNK_OPTIMIZATION']

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest', '@chromatic-com/storybook'],
  // Turns on `Story.test()`
  features: { experimentalTestSyntax: true },
  viteFinal: (config) =>
    mergeConfig(config, {
      build: {
        // Storybook's own code is in chunks of up to 900 kB
        chunkSizeWarningLimit: 1000,
        rolldownOptions: {
          onLog: (level, log, defaultHandler) => {
            if (!IGNORED_WARNINGS.includes(log.code ?? '')) defaultHandler(level, log)
          }
        }
      }
    } satisfies UserConfig),
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true
  }
})
