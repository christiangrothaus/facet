/** Quick-pick swatches shown in the color picker popover (common high-visibility colors) */
export const COLOR_PICKER_PRESETS = [
  '#ffffff',
  '#000000',
  '#ff0000',
  '#ff6600',
  '#ffd700',
  '#ffff00',
  '#00ff00',
  '#00ffff',
  '#0088ff',
  '#8b00ff',
  '#ff00ff'
] as const

/** Arrow-key step for the saturation/value area (0-1 range) */
export const COLOR_PICKER_SV_STEP = 0.01
/** Arrow-key step for the hue slider (degrees) */
export const COLOR_PICKER_HUE_STEP = 1
/** Multiplier applied to the arrow-key steps while Shift is held */
export const COLOR_PICKER_SHIFT_MULTIPLIER = 10
/** Debounce applied to onChange while dragging, so expensive updates don't pile up */
export const COLOR_PICKER_CHANGE_DEBOUNCE_MS = 50
/** How long the copy button shows its "copied" checkmark */
export const COLOR_PICKER_COPIED_FEEDBACK_MS = 1500
/** Arrow-key step for the alpha slider (percent) */
export const COLOR_PICKER_ALPHA_STEP = 1
/** Size of one checkerboard tile behind translucent swatches */
export const COLOR_PICKER_CHECKER_SIZE_PX = 8
