import { css, keyframes } from 'styled-components'
import { space } from './space'
import theme from './theme'

/** Equivalent of Tailwind's `transition duration-*` (or `transition-all` with property 'all') */
export const transition = (durationMs = 150, property: string = theme.transitions.properties) => css`
  transition-property: ${property};
  transition-timing-function: ${theme.transitions.easing};
  transition-duration: ${durationMs}ms;
`

/**
 * The keyboard focus ring. `baseShadow` is the element's own resting box-shadow, kept underneath the ring
 * so focusing doesn't flatten it.
 */
export const focusRing = (baseShadow?: string) => css`
  &:focus-visible {
    outline: none;
    box-shadow: ${[baseShadow, theme.shadows.focusRing, theme.shadows.focusGlow].filter(Boolean).join(', ')};
  }
`

/** Disabled look shared by every control. Keeps pointer events so the not-allowed cursor shows. */
export const controlDisabled = css`
  &:disabled,
  &[aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
  }
`

/** What all single-line controls share: height, text size, motion, focus ring and disabled state */
export const controlBase = css`
  height: ${theme.sizes.control};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  ${transition(150)}
  ${controlDisabled}
`

/** The recessed "well" surface of inputs, with hover/focus border states */
export const wellSurface = css`
  background-color: ${theme.colors.well};
  border: 1px solid ${theme.colors.fieldBorder};
  box-shadow: ${theme.shadows.well};

  &:hover:not(:disabled, [aria-disabled='true']) {
    border-color: ${theme.colors.neutral[40]};
  }

  &:focus-visible {
    border-color: ${theme.colors.accent[40]};
  }

  ${focusRing(theme.shadows.well)}
`

/** Unchecked checkbox/radio/toggle/tile: a well with a stronger outline, since its edge is all that shows it */
export const uncheckedSurface = css`
  ${wellSurface}
  border-color: ${theme.colors.controlOutline};

  &:hover:not(:disabled, [aria-disabled='true']) {
    border-color: ${theme.colors.neutral[60]};
  }
`

export const inputBase = css`
  ${controlBase}
  ${wellSurface}
  width: 100%;
  padding: 0 ${space(2)};
  border-radius: ${theme.radii.md};

  &::placeholder {
    color: ${theme.colors.textMuted};
    user-select: none;
  }

  /* With :hover, so it outranks wellSurface's hover border */
  &[aria-invalid='true'],
  &[aria-invalid='true']:hover {
    border-color: ${theme.colors.danger[50]};
  }
`

/** Checked checkbox/radio: accent fill with the raised top edge */
export const checkedSurface = css`
  background-color: ${theme.colors.accent[40]};
  border-color: ${theme.colors.accent[40]};
  color: ${theme.colors.onFill};
  box-shadow: ${theme.shadows.pressed};
  ${focusRing(theme.shadows.pressed)}

  &:hover:not(:disabled, [aria-disabled='true']) {
    background-color: ${theme.colors.accent[30]};
    border-color: ${theme.colors.accent[40]};
  }
`

/** Raised button surface: fill set by the variant, light top edge, drop shadow and a press-down on click */
export const buttonBase = css`
  ${controlBase}
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${space(1)};
  padding: 0 ${space(3)};
  border: 1px solid transparent;
  border-radius: ${theme.radii.md};
  font-weight: 600;
  cursor: pointer;
  user-select: none;
  box-shadow: ${theme.shadows.raised};
  ${focusRing(theme.shadows.raised)}

  &:active:not(:disabled, [aria-disabled='true']) {
    translate: 0 1px;
    box-shadow: ${theme.shadows.pressed};
  }
`

/** Borderless button that only shows a fill on hover (nav footer, title bar app buttons) */
export const ghostControl = css`
  display: flex;
  align-items: center;
  border-radius: ${theme.radii.md};
  color: ${theme.colors.neutral[50]};
  cursor: pointer;
  ${transition(150)}
  ${focusRing()}

  &:hover {
    color: ${theme.colors.neutral[80]};
    background-color: ${theme.colors.neutral[10]};
  }

  &:active {
    background-color: ${theme.colors.neutral[20]};
  }
`

/** Square control-height box with centered content (icon buttons, swatch triggers, toggle tiles) */
export const squareControl = css`
  width: ${theme.sizes.control};
  height: ${theme.sizes.control};
  padding: 0;
  justify-content: center;
  flex-shrink: 0;
`

/** A full-width row in a dropdown/context menu */
export const menuItem = css`
  display: flex;
  align-items: center;
  gap: ${space(2)};
  width: 100%;
  min-height: ${theme.sizes.control};
  padding: ${space(1)} ${space(2)};
  border-radius: ${theme.radii.sm};
  background-color: transparent;
  box-shadow: none;
  color: ${theme.colors.neutral[80]};
  font-size: ${theme.fontSizes.sm[0]};
  line-height: ${theme.fontSizes.sm[1]};
  text-align: left;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  ${transition(100)}
  ${controlDisabled}

  &:hover:not(:disabled, [aria-disabled='true']) {
    background-color: ${theme.colors.controlHover};
  }

  &:active:not(:disabled, [aria-disabled='true']) {
    translate: none;
    box-shadow: none;
  }

  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px ${theme.colors.accent[40]};
  }
`

/** Accent glow for selected (not focused) items */
export const focusAccent = css`
  box-shadow: ${theme.shadows.focusAccent};
`

/** How far the focus ring and its glow reach past an element */
export const FOCUS_GLOW_SPACE = 2

/**
 * For scroll containers: a scrolling box clips on both axes, which cuts off the focus ring of the
 * inputs at its edges. The padding gives the ring room, the negative margin keeps the layout in place.
 */
export const focusGlowRoom = css`
  padding: ${space(FOCUS_GLOW_SPACE)};
  margin: -${space(FOCUS_GLOW_SPACE)};
`

export const absoluteFill = css`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`

export const absoluteCenter = css`
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
`

export const keyCapShadow = css`
  box-shadow: ${theme.shadows.keyCap};
`

/** The raised frame of a section: surface fill, border, padding, shadow and focus ring */
export const section = css`
  background-color: ${theme.colors.surface};
  border: 1px solid ${theme.colors.borderSubtle};
  border-radius: ${theme.radii.md};
  padding: 1rem;
  box-shadow: ${theme.shadows.surface};
  ${focusRing(theme.shadows.surface)}
`

/** Page content gap between the page header and the content below it */
export const PAGE_GAP = 4

/** Horizontal padding of the page */
export const PAGE_PADDING = 4

/** Vertical padding of the page header */
export const PAGE_HEADER_VERTICAL_PADDING = 2

/** Width/height of the global `::-webkit-scrollbar` */
export const SCROLLBAR_SIZE = '0.75rem'

/**
 * For a scroll container directly below `Page.Header`: pulls it up across the page gap so content
 * scrolls all the way to the header border, and out across the page's horizontal padding so the
 * scrollbar sits at the window edge, keeping both as inner padding. The scrollbar gutter is always
 * reserved and taken out of the end padding, so the scrollbar appearing never shifts the content.
 * `extraPadding` is in `space()` units.
 */
export const scrollUnderPageHeader = (extraPadding = 0) => css`
  margin-top: -${space(PAGE_GAP)};
  padding-top: ${space(PAGE_GAP + extraPadding)};
  margin-inline: -${space(PAGE_PADDING)};
  padding-inline: ${space(PAGE_PADDING + extraPadding)};
  padding-inline-end: calc(${space(PAGE_PADDING + extraPadding)} - ${SCROLLBAR_SIZE});
  scrollbar-gutter: stable;
`

export const slider = css`
  flex-grow: 1;
  cursor: pointer;
  height: 0.5rem;
  color: ${theme.colors.track};
  background-color: ${theme.colors.track};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.full};
  box-shadow: ${theme.shadows.well};
  -webkit-appearance: none;
  appearance: none;
  ${transition(150)}

  &::-webkit-slider-thumb {
    cursor: pointer;
    background-color: ${theme.colors.accent[40]};
    border: 2px solid ${theme.colors.onFill};
    border-radius: ${theme.radii.full};
    width: 1rem;
    height: 1rem;
    ${transition(150, 'all')}
    -webkit-appearance: none;
    appearance: none;
    box-shadow: ${theme.shadows.sliderThumb};
  }

  &:hover::-webkit-slider-thumb {
    background-color: ${theme.colors.accent[50]};
    scale: 1.15;
  }

  &:active::-webkit-slider-thumb {
    scale: 1.05;
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${theme.shadows.well};
  }

  &:focus-visible::-webkit-slider-thumb {
    box-shadow:
      0 1px 3px 0 ${theme.colors.shadow},
      0 0 0 3px ${theme.colors.accent[40]},
      ${theme.shadows.focusGlow};
  }

  ${controlDisabled}
`

export const colorSwatch = css`
  &::-webkit-color-swatch {
    border: 0;
    border-radius: ${theme.radii.md};
  }

  &::-webkit-color-swatch-wrapper {
    padding: 0;
    border: 1px solid ${theme.colors.border};
    border-radius: ${theme.radii.md};
  }
`

const spinKeyframes = keyframes`
  to {
    transform: rotate(360deg);
  }
`

export const spin = css`
  animation: ${spinKeyframes} 1s linear infinite;
`
