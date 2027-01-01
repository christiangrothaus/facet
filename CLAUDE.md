# Facet (`@christiangrothaus/facet`)

Generic React components, inputs, hooks and styles that any React app could use. Apps install the tarball of a git tag and compile its TypeScript source, so there is no build step. This repo is public. The `ui-developer` agent does the work here. After a non-trivial change, run the `code-reviewer` agent on the diff, pass its findings back to the agent that made the change, and review the fixes again. Stop when no critical or important findings are left, or after two rounds of fixes, and report what is still open.

When you change something a future session needs to know (a command, convention or pitfall), update this file in the same change.

## Rules

- Nothing here may know about an app that uses it: no app names, Electron, store, analytics or router. A component that needs the app takes a callback or prop (`onError`, `onOpen`, `onDismiss`), and the app wraps it.
- Name components after what they are, not where an app uses them (`Section`, not `SettingsSection`), and keep app wording out of comments, tests and stories.
- Don't add a second component for what a prop or composition of an existing one can do: `Section` is the one titled frame (`Section.Row`s, a padded `Section.Body`, collapsible, searchable), `Notice` the one callout, `ToggleButton` the one pressed/unpressed button, `Button` also the icon button (it turns square when its content has an icon and no text, and `title` is its tooltip and accessible name) and the split button (`menu` adds a joined chevron that opens it). Inside the package, what `Dropdown` imports uses `Button/BaseButton`, because `Button` imports `Dropdown`.
- Every input is a part of `Input` (`src/components/Input/`): `Input.Text`, `Input.Number`, `Input.Radio`, …. A new one gets its own folder there (component, styles, story), an entry in `Input.ts`, and its props type exported from `index.ts`, but not the component. `Input.ts` imports the parts, so a part imports another one from its file, not through `Input`.
- The props of an input build on `InputBaseProps` (`NumericInputProps` for numbers) in `Input.types.ts` and declare only what is their own, with a one-line comment each. Every base prop has to work in every part, so what only some support, like `disabled`, stays out of the base. `Input.Radio` is an option of a group, so it only takes some of them.
- Built-in text, visible or accessible, goes through `useLabels()` (`src/providers/LabelsProvider.tsx`), so an app can translate it with a `LabelsProvider`. New text needs a key in `UiLabels` and its English default, a function if it holds values. Props that set the same text win.
- Export everything an app needs from `src/index.ts`, by name. Apps don't import from deeper paths, except `src/styles/tokens.css`.
- A new dependency of the source goes into `peerDependencies` and `devDependencies`, not `dependencies`, and is a breaking change, because apps have to install it. The app's copy is used, so there is one of React, styled-components, motion and floating-ui: a second one breaks their hooks and contexts.
- Never add a `prepare`, `prepack`, `build`, `preinstall`, `install` or `postinstall` script: with one of them, npm installs all dev dependencies when an app installs the package with a `github:` dependency.
- Prefer constants over magic numbers (`src/constants/`). Re-export types with `export type { … }`, because apps compile one file at a time and can't tell types from values.
- Use blank lines to make code easy to scan: between logical steps, around multi-line blocks and before a final `return` that follows other steps, but not between JSX siblings, where ESLint removes them.

## Styles

- styled-components, with styles in a sibling `Component.styles.ts`. Use `theme`, `space()` (`space(4) === '1rem'`), the mixins and the media queries of `src/styles/`, `$`-prefixed props for style-only props, `motion/react` for animation (not CSS `@keyframes`) and `lucide-react` icons.
- Quiet text and placeholders use `theme.colors.textMuted` (`neutral[60]` on a neutral-20 fill), not `neutral[40]`, which is too dim to read in dark mode.
- Anything raised uses a role token, never `neutral[10]`/`[20]`: in the light palette those are darker than the page, so they are only hover and pressed fills. Each token's comment in `theme.ts` says what it is for:
  - Surfaces: `surface` (cards, sections), `surfaceRaised` (popovers, tooltips, notifications), `surfaceDialog` and `surfaceMenu`, with `theme.shadows.surface`/`popover`/`dialog`/`menu`.
  - Controls: `controlRaised` and `controlRaisedHover` with `theme.shadows.raised`, `controlHover` for the hover of flat controls and menu rows, `track` for the groove of tabs and sliders.
- A shadow variable in `tokens.css` holds a complete shadow. An empty one is `0 0 transparent`, because `none` is invalid in a list of shadows.
- Colored fills with text or icons use step 40, and step 30 on hover (white on step 50 is too weak). Accent, danger and warning text uses step 60. Unchecked boxes and tracks use `uncheckedSurface`, whose outline (`controlOutline`) is stronger than the `fieldBorder` of text fields, which in the light palette is stronger than `border`.
- Focus rings (`focusRing`, `theme.shadows.focusRing`/`focusGlow`) draw outside the element, so any `overflow` other than `visible` on an ancestor clips them at its edges. `Tabs.Tab` sets `overflow: auto`: for content with inputs against its edges, an app renders `<Tabs>` without children and draws the selected panel itself. Apply `focusGlowRoom` only to the scroll container itself; on a child, its negative margin adds scrollbars.
- `src/styles/tokens.css` holds the color variables for both palettes, and `theme.ts` references them. An app imports the CSS once and renders `StyleProvider`.
- Components import the static `theme`, so passing an extended `theme` to `StyleProvider` only affects the app's own styles. Tokens only one app needs belong in that app's theme.
- `GlobalStyle` paints the page background unless the `html` element has `data-transparent`, for transparent windows.
- Modals and context menus render into `#root`, dropdowns into `#popper`, both falling back to `body`. `getLayersAboveModal` also knows `#alert`.

## Behavior

- Inputs name themselves with `useControlLabel`: after their `aria-label`, `label` or the title of their `Section.Row`. A row with several controls needs `isGroup`.
- Number fields apply valid values while typing and limit the rest on blur or Enter. The mouse wheel changes a control only while it has focus (`useWheelStep`).
- A mounted input can be given another field's value and `onChange` before it blurs. So whatever an input applies late must use the `onChange` from when the value was entered, or the input must remount for another field `name`, like `Input.Color`. Such an input also needs `useWaitingInput`, so apps can call `settleInputs()`.
- `Modal` traps focus and closes on Escape. Anything floating that can open inside one needs a `useFloatingNodeId`, so that Escape closes it before the modal (see `Tooltip`, `Dropdown`). Confirmations put the initial focus on Cancel (`initialFocusRef`).
- `Dropdown` popups are a `menu` by default, in which `MenuItem`s get their roles and arrow keys. Set `popupRole="dialog"` for one that holds other controls, so the arrow keys stay with them.
- `InlineMessage` is the icon-plus-text line for what is wrong with a field or row. Errors that appear later go inside an always-rendered `role="status"` element.

## Storybook

- `npm run storybook` serves the stories on port 6006; `npm run build-storybook` checks that they build, as CI does.
- Stories are CSF factories: `preview.meta()` from `.storybook/preview.tsx`, then `meta.story()`.
- Every component an app can render has a story next to it, `Component.stories.tsx`, titled `<Group>/<Component>` (Actions, Feedback, Inputs, Layout, Navigation, Overlays, Text). Parts such as `Tabs.Tab` or `Section.Row` are covered by the story of their component, whose `subcomponents` add their props to the docs. The parts of `Input` have a story each, titled `Inputs/Input.Text`; `Input.Radio` is in that of `Input.RadioGroup`.
- Controlled components hold their value in `.storybook/Stateful.tsx`. The Docs page of a component is generated from its props and their comments. It stays empty for a `component` with type arguments (`Input.RadioGroup<string>`), so leave them out.
- The Palette button in the toolbar switches between the dark (default) and light tokens; check both.
- An overlay has an `Open` story that opens it in `play`, so its open look gets a snapshot. Wrap it in `.storybook/OverlayFrame.tsx`, which gives the snapshot its size, and give it `tags: ['!autodocs']`, because docs pages don't run `play`.
- A story whose content fades, scales or moves in when it mounts or opens needs a `play` that ends with `waitUntilStill(element)` (`.storybook/test-utils.tsx`), or the accessibility check measures half-faded colors. Pass the element that animates itself, not one around it such as the positioned wrapper of a tooltip.

## Tests

Vitest runs three projects (`vitest.config.mts`):

- `dark` and `light`: render every story in headless Chromium, once in each palette, and run the tests attached to it. A test that checks a color has to hold in both. Component tests go here, at the end of the story file, as `Tests.test('should …', async ({ mount, userEvent }) => …)`. They also show in Storybook under the component's `Tests` story.
- `unit`: `*.test.ts(x)` files in jsdom, for hooks and utils. They render with `render` from `src/test-utils.tsx`.

Pitfalls of the `.test()` syntax (experimental, turned on in `.storybook/main.ts`):

- The name has to be a string literal and unique in its story, and the story has to be exported, because Storybook reads them without running the file. For several rows, loop inside one test, with a `step` for each.
- Attach tests only to the `Tests` story, which has `tags: ['!autodocs']` and `parameters: TEST_PARAMETERS`. Tests inherit these, which keeps them out of the docs and Chromatic from taking a snapshot of each.
- `mount(<Component />)` renders something else than the story, and starts over when called again. To change props or remove the element, use `mountRerenderable` (`.storybook/test-utils.tsx`).
- It's a real browser: await every `expect` and event, use `screen` for what renders into a portal, `waitFor` for what closes with an animation, and real timers with wide margins. Leave a field with `userEvent.tab()`; after `element.blur()` React hasn't rendered yet.
- Tests need Playwright's Chromium: `npx playwright install chromium`. `playwright` is pinned, so the browser changes only on purpose.

Accessibility checks (`a11y.test`) are on `error`: a violation in any story except `Tests` fails the run. The run checks both palettes; the Accessibility panel in Storybook checks the one that is shown.

## Visual tests

The Visual Tests addon (Chromatic) takes a snapshot of every story except `Tests`, in the light and the dark palette (`chromatic.modes` in `.storybook/preview.tsx`). It isn't linked to a project yet: open the Visual Tests panel in Storybook, sign in and choose a project, which writes `chromatic.config.json`. Motion's animations are skipped there; Chromatic itself ends CSS animations.

## Commands

`npm test` runs all projects once, `npm test -- Modal` the files whose path contains "Modal", and `npm test -- --project unit` one project; `npm run test:watch` keeps running. Also `npm run tsc`, `npm run lint` and `npm run format`. `npm run setup:hooks` (once per checkout) turns on the pre-commit hook in `.githooks/`: `lint-staged`, `format:check` and `tsc`. CI runs all checks on pushes to `main` and on PRs.

## Release

Apps pin a tag, so a change reaches them only after a release:

1. Bump `version` in `package.json` and `package-lock.json` (`npm version <version> --no-git-tag-version`): major when an app has to change something, such as a removed export or a new required label. Always bump it, because bundlers cache packages by version.
2. Commit, tag the commit `vX.Y.Z`, and push both. Never move a published tag: apps lock the tarball's checksum.
3. In the app, install `https://github.com/christiangrothaus/facet/archive/refs/tags/vX.Y.Z.tar.gz`.

To try a change in an app before releasing it, run `npm link <path to this folder>` there. The app's bundler and test runner then have to resolve what this folder imports from the app's `node_modules`, or there are two copies of React.
