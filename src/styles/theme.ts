// Color values live as CSS variables on `:root` in tokens.css (with a light-mode override); the theme only references them.
const scale = <T extends number>(name: string, steps: readonly T[]) =>
  Object.fromEntries(steps.map((step) => [step, `var(--${name}-${step})`])) as Record<T, string>

const NEUTRAL_STEPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90] as const
const COLOR_STEPS = [20, 30, 40, 50, 60, 70, 80] as const

const theme = {
  colors: {
    neutral: scale('neutral', NEUTRAL_STEPS),
    accent: scale('accent', COLOR_STEPS),
    success: scale('success', COLOR_STEPS),
    danger: scale('danger', COLOR_STEPS),
    warning: scale('warning', COLOR_STEPS),
    // Content (text/icons) placed on a colored fill: buttons/badges use onAccent/onDanger,
    // controls (checkbox, radio, dropdown items, toggle thumb) use onFill
    onAccent: 'var(--on-accent)',
    onDanger: 'var(--on-danger)',
    onFill: 'var(--on-fill)',
    shadow: 'var(--shadow-color)',
    // Quiet text and icons on the page, raised surfaces and wells (placeholders, units, hints); use neutral[60] on neutral 20
    textMuted: 'var(--text-muted)',
    // Border colors: borderSubtle for dividers and section outlines, border for controls, cards and popovers
    borderSubtle: 'var(--border-subtle)',
    border: 'var(--border)',
    // Border of unchecked checkboxes, radios, toggles and side tiles
    controlOutline: 'var(--control-outline)',
    // Border of text, number and select fields
    fieldBorder: 'var(--field-border)',
    // Background of recessed controls (inputs, toggles, unchecked boxes)
    well: 'var(--control-well)',
    // Groove that something slides in (tab row, slider)
    track: 'var(--control-track)',
    // Raised surfaces: surface for cards and sections, surfaceRaised for popovers, tooltips and notifications
    surface: 'var(--surface)',
    surfaceRaised: 'var(--surface-raised)',
    surfaceDialog: 'var(--surface-dialog)',
    surfaceMenu: 'var(--surface-menu)',
    // Covers the page behind a dialog
    backdrop: 'var(--backdrop)',
    // Fill of raised controls (secondary button, selected tab, key cap) and its hover
    controlRaised: 'var(--control-raised)',
    controlRaisedHover: 'var(--control-raised-hover)',
    // Hover fill of flat controls and menu rows
    controlHover: 'var(--control-hover)'
  },
  sizes: {
    // Height of every single-line control (buttons, inputs, selects) and the side of square controls
    control: '2rem',
    // Side of the small controls that sit in a control-height row (checkbox, radio)
    controlSm: '1.25rem'
  },
  zIndices: {
    modal: 1000,
    dropdown: 1050,
    alert: 1100,
    rightClickMenu: 1200,
    tooltip: 1250
  },
  shadows: {
    modal: '0 0 1rem var(--shadow-color)',
    focusAccent: '0 0 8px 4px var(--accent-40)',
    // Keyboard focus: a 2px ring offset by a 2px gap in the page color, plus a faint glow
    focusRing: '0 0 0 2px var(--neutral-0), 0 0 0 4px var(--accent-40)',
    focusGlow: '0 0 12px 2px color-mix(in oklab, var(--accent-40) 35%, transparent)',
    // Raised controls (buttons): a light top edge plus a soft drop shadow
    raised: 'inset 0 1px 0 0 var(--control-highlight), var(--shadow-raised)',
    // Pressed raised controls keep the top edge but lose the drop shadow
    pressed: 'inset 0 1px 0 0 var(--control-highlight)',
    // Slider thumb: an outline that keeps its light ring visible on a light track, plus a drop shadow
    sliderThumb: '0 0 0 1px var(--slider-thumb-outline), 0 1px 3px 0 var(--shadow-color)',
    // Recessed controls (inputs, tracks, unchecked boxes): a shadow along the inner top edge
    well: 'var(--shadow-well)',
    keyCap: 'var(--shadow-key-cap)',
    // Raised surfaces: cards and sections, popovers, context menus and dialogs
    surface: 'var(--shadow-surface)',
    popover: 'var(--shadow-popover)',
    menu: 'var(--shadow-menu)',
    dialog: 'var(--shadow-dialog)',
    sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
  },
  fonts: {
    // Tailwind's font-mono stack
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
  },
  // [font-size, line-height] pairs matching Tailwind's text-* utilities
  fontSizes: {
    xs: ['0.75rem', '1rem'],
    sm: ['0.875rem', '1.25rem'],
    base: ['1rem', '1.5rem'],
    lg: ['1.125rem', '1.75rem'],
    xl: ['1.25rem', '1.75rem'],
    '2xl': ['1.5rem', '2rem'],
    '3xl': ['1.875rem', '2.25rem']
  },
  radii: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    full: '9999px'
  },
  breakpoints: {
    window: '850px'
  },
  transitions: {
    // Properties covered by Tailwind's `transition` utility
    properties:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, translate, scale, rotate, filter, backdrop-filter, display, visibility, content-visibility, overlay, pointer-events',
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
  }
} as const

export type Theme = typeof theme

export default theme
