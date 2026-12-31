import { createGlobalStyle } from 'styled-components'
import { SCROLLBAR_SIZE } from './mixins'
import theme from './theme'

// Wrapped in `@layer base` so component styles always win over these rules regardless of
// specificity. Includes the browser resets the app relies on (ported from Tailwind's preflight).
const GlobalStyle = createGlobalStyle`
  @layer base {
    *,
    ::after,
    ::before,
    ::backdrop,
    ::file-selector-button {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      border: 0 solid;
    }

    html {
      line-height: 1.5;
      -webkit-text-size-adjust: 100%;
      tab-size: 4;
    }

    hr {
      height: 0;
      color: inherit;
      border-top-width: 1px;
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
      font-size: inherit;
      font-weight: inherit;
    }

    a {
      color: inherit;
      text-decoration: inherit;
    }

    b,
    strong {
      font-weight: bolder;
    }

    small {
      font-size: 80%;
    }

    table {
      text-indent: 0;
      border-color: inherit;
      border-collapse: collapse;
    }

    ol,
    ul,
    menu {
      list-style: none;
    }

    img,
    svg,
    video,
    canvas,
    audio,
    iframe,
    embed,
    object {
      display: block;
      vertical-align: middle;
    }

    img,
    video {
      max-width: 100%;
      height: auto;
    }

    button,
    input,
    select,
    optgroup,
    textarea,
    ::file-selector-button {
      font: inherit;
      font-feature-settings: inherit;
      font-variation-settings: inherit;
      letter-spacing: inherit;
      color: inherit;
      border-radius: 0;
      background-color: transparent;
      opacity: 1;
    }

    ::placeholder {
      opacity: 1;
      color: ${theme.colors.textMuted};
    }

    textarea {
      resize: vertical;
    }

    button,
    input:where([type='button'], [type='reset'], [type='submit']),
    ::file-selector-button {
      appearance: button;
    }

    ::-webkit-inner-spin-button,
    ::-webkit-outer-spin-button {
      height: auto;
    }

    [hidden]:where(:not([hidden='until-found'])) {
      display: none !important;
    }

    * {
      border-color: ${theme.colors.borderSubtle};
      color-scheme: light dark;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      font-family: 'Inter', 'Microsoft YaHei UI', sans-serif;
      color: inherit;

      &::selection {
        background-color: ${theme.colors.accent[40]};
        color: ${theme.colors.onAccent};
      }
    }

    *:focus-visible {
      outline: none;
      box-shadow: ${theme.shadows.focusRing}, ${theme.shadows.focusGlow};
    }

    /* Set data-transparent on the html element of a window that others show through */
    html:not([data-transparent]) {
      background-color: ${theme.colors.neutral[0]};
      color: ${theme.colors.neutral[80]};
    }

    /* UI text isn't selectable, like in a native app; text fields still are. Components can opt back in
       with user-select: text, which wins because this rule is in the base layer. */
    html {
      user-select: none;
    }

    input,
    textarea,
    [contenteditable]:not([contenteditable='false']) {
      user-select: text;
    }

    #root {
      h1,
      h2,
      h3,
      h4,
      h5,
      h6 {
        margin: 0;
        font-weight: 500;
      }

      h1 {
        font-size: ${theme.fontSizes['3xl'][0]};
        line-height: ${theme.fontSizes['3xl'][1]};
      }

      h2 {
        font-size: ${theme.fontSizes['2xl'][0]};
        line-height: ${theme.fontSizes['2xl'][1]};
      }

      h3 {
        font-size: ${theme.fontSizes.xl[0]};
        line-height: ${theme.fontSizes.xl[1]};
      }

      h4 {
        font-size: ${theme.fontSizes.lg[0]};
        line-height: ${theme.fontSizes.lg[1]};
      }

      h5 {
        font-size: ${theme.fontSizes.base[0]};
        line-height: ${theme.fontSizes.base[1]};
      }

      h6 {
        font-size: ${theme.fontSizes.sm[0]};
        line-height: ${theme.fontSizes.sm[1]};
      }

      button,
      textarea {
        margin: 0;
      }
    }

    /* Slim pill-shaped thumb, inset from the edges by a transparent border (background-clip keeps the
       border unpainted). Not scoped to #root so portalled popovers get it too. Don't set the standard
       scrollbar-width/scrollbar-color here: Chromium ignores these ::-webkit-scrollbar rules when they're set. */
    ::-webkit-scrollbar {
      width: ${SCROLLBAR_SIZE};
      height: ${SCROLLBAR_SIZE};
    }

    ::-webkit-scrollbar-track,
    ::-webkit-scrollbar-corner {
      background-color: transparent;
    }

    ::-webkit-scrollbar-button {
      display: none;
    }

    ::-webkit-scrollbar-thumb {
      min-height: 2.5rem;
      min-width: 2.5rem;
      background-color: ${theme.colors.neutral[20]};
      background-clip: padding-box;
      border: 3px solid transparent;
      border-radius: ${theme.radii.full};

      &:hover {
        background-color: ${theme.colors.neutral[30]};
      }

      &:active {
        background-color: ${theme.colors.neutral[40]};
      }
    }
  }

  /* Reduced motion, see ReducedMotionProvider */
  html[data-reduced-motion] *,
  html[data-reduced-motion] ::before,
  html[data-reduced-motion] ::after {
    transition: none !important;
  }
`

export default GlobalStyle
