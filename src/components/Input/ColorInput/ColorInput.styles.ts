import { motion } from 'motion/react'
import styled, { css } from 'styled-components'
import { COLOR_PICKER_CHECKER_SIZE_PX } from '../../../constants/color-picker'
import {
  buttonBase,
  controlDisabled,
  focusRing,
  inputBase,
  space,
  squareControl,
  theme,
  transition
} from '../../../styles'

// Inner ring keeps very dark/light swatches distinguishable from the panel background
const SWATCH_INNER_RING = `inset 0 0 0 1px color-mix(in oklab, ${theme.colors.neutral[0]} 25%, transparent)`

const swatchBorder = css`
  border: 1px solid ${theme.colors.border};
  box-shadow: ${SWATCH_INNER_RING};
  ${focusRing(SWATCH_INNER_RING)}
`

const checkerboard = `conic-gradient(#ccc 25%, #fff 0 50%, #ccc 0 75%, #fff 0) 0 0 / ${COLOR_PICKER_CHECKER_SIZE_PX}px ${COLOR_PICKER_CHECKER_SIZE_PX}px`

/** Paints `--swatch-color` over a checkerboard so translucent colors read as translucent */
const swatchFill = css`
  background: linear-gradient(var(--swatch-color), var(--swatch-color)), ${checkerboard};
`

export const ColorInputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(2)};
`

export const ColorTrigger = styled.button<{ $isOpen: boolean }>`
  ${squareControl}
  border-radius: ${theme.radii.md};
  cursor: pointer;
  ${swatchFill}
  ${swatchBorder}
  ${transition(150)}

  &:hover:not(:disabled) {
    border-color: ${theme.colors.neutral[40]};
  }

  ${({ $isOpen }) =>
    $isOpen &&
    css`
      border-color: ${theme.colors.accent[40]};
      box-shadow: ${SWATCH_INNER_RING}, ${theme.shadows.focusRing};
    `}

  ${controlDisabled}
`

export const PickerPopover = styled(motion.div)`
  padding: ${space(3)};
  background-color: ${theme.colors.neutral[10]};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.radii.lg};
  box-shadow: 0 25px 50px -12px ${theme.colors.shadow};
`

export const PickerPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space(3)};
  width: 15rem;
`

export const SaturationArea = styled.div<{ $hue: number }>`
  position: relative;
  height: 9rem;
  border-radius: ${theme.radii.md};
  background:
    linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent),
    hsl(${({ $hue }) => $hue} 100% 50%);
  cursor: crosshair;
  touch-action: none;
  ${focusRing()}
`

const thumb = css`
  position: absolute;
  width: 0.875rem;
  height: 0.875rem;
  border: 2px solid #fff;
  border-radius: ${theme.radii.full};
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 0.4),
    0 1px 3px rgb(0 0 0 / 0.5);
  translate: -50% -50%;
  pointer-events: none;
`

export const SaturationThumb = styled.div`
  ${thumb}
`

const sliderTrack = css`
  position: relative;
  height: 0.625rem;
  border-radius: ${theme.radii.full};
  cursor: pointer;
  touch-action: none;
  ${focusRing()}
`

export const HueSlider = styled.div`
  ${sliderTrack}
  background: linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);
`

export const HueThumb = styled.div`
  ${thumb}
  top: 50%;
`

/** Expects `--slider-color` (the opaque color) to be set inline */
export const AlphaSlider = styled.div`
  ${sliderTrack}
  background: linear-gradient(to right, transparent, var(--slider-color)), ${checkerboard};
`

export const AlphaThumb = styled.div`
  ${thumb}
  top: 50%;
  ${swatchFill}
`

export const ValueRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${space(2)};
`

export const PreviewSwatch = styled.div`
  ${squareControl}
  border-radius: ${theme.radii.md};
  ${swatchFill}
  ${swatchBorder}
`

export const HexField = styled.label`
  position: relative;
  display: flex;
  flex-grow: 1;
  align-items: center;
`

export const HexPrefix = styled.span`
  position: absolute;
  left: ${space(2)};
  color: ${theme.colors.textMuted};
  font-family: ${theme.fonts.mono};
  pointer-events: none;
  user-select: none;
`

export const HexInput = styled.input`
  ${inputBase}
  padding-left: ${space(5)};
  font-family: ${theme.fonts.mono};
  text-transform: uppercase;
`

export const AlphaField = styled.label`
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  width: 3.5rem;
`

export const AlphaSuffix = styled.span`
  position: absolute;
  right: ${space(2)};
  color: ${theme.colors.textMuted};
  font-family: ${theme.fonts.mono};
  pointer-events: none;
  user-select: none;
`

export const AlphaInput = styled.input`
  ${inputBase}
  padding-right: ${space(5)};
  font-family: ${theme.fonts.mono};
  text-align: right;
`

// Square secondary button
export const CopyButton = styled.button<{ $isCopied: boolean }>`
  ${buttonBase}
  ${squareControl}
  border-color: ${theme.colors.border};
  background-color: ${theme.colors.neutral[20]};
  color: ${({ $isCopied }) => ($isCopied ? theme.colors.success[50] : theme.colors.neutral[60])};

  &:hover {
    background-color: ${theme.colors.neutral[30]};
    color: ${({ $isCopied }) => ($isCopied ? theme.colors.success[50] : theme.colors.neutral[80])};
  }
`

export const Presets = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(1.25rem, 1fr));
  gap: ${space(1.5)};
  padding-top: ${space(3)};
  border-top: 1px solid ${theme.colors.border};
`

export const PresetSwatch = styled.button<{ $isSelected: boolean }>`
  aspect-ratio: 1;
  padding: 0;
  border-radius: ${theme.radii.sm};
  cursor: pointer;
  ${swatchBorder}
  ${transition(150)}

  &:hover {
    scale: 1.15;
  }

  ${({ $isSelected }) =>
    $isSelected &&
    css`
      box-shadow:
        0 0 0 2px ${theme.colors.neutral[10]},
        0 0 0 4px ${theme.colors.accent[40]};
    `}
`
