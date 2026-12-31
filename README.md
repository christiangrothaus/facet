# Facet

Generic React components, inputs, hooks and styles, built with TypeScript, styled-components, Motion and Floating UI. Every component works in a dark and a light palette.

## Install

Facet is installed from the tarball of a git tag; it isn't on npm.

```sh
npm install https://github.com/christiangrothaus/facet/archive/refs/tags/v1.0.0.tar.gz
```

npm 12 and later block dependencies from a URL by default. Allow them for your own dependencies with `allow-remote=root` in your project's `.npmrc`.

It also needs these peer dependencies: `react`, `react-dom`, `styled-components`, `motion`, `@floating-ui/react`, `lucide-react` and `lodash`.

The package has no build step: it ships TypeScript source, so your bundler and test runner have to compile `node_modules/@christiangrothaus/facet`, which most skip by default.

## Use

```tsx
import { Button, StyleProvider } from '@christiangrothaus/facet'
import '@christiangrothaus/facet/src/styles/tokens.css'

export const App = () => (
  <StyleProvider>
    <Button>Save</Button>
  </StyleProvider>
)
```

To translate the built-in text, wrap the app in a `LabelsProvider`.

## Develop

```sh
npm install
npx playwright install chromium
npm run setup:hooks
npm run storybook
```

`npm run setup:hooks` turns on the pre-commit checks. `npm test`, `npm run lint`, `npm run format:check` and `npm run tsc` run the checks that CI runs.

## License

[MIT](LICENSE)
