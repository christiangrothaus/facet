import { clamp } from 'lodash'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { MutableRefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  COLOR_PICKER_ALPHA_STEP,
  COLOR_PICKER_COPIED_FEEDBACK_MS,
  COLOR_PICKER_HUE_STEP,
  COLOR_PICKER_PRESETS,
  COLOR_PICKER_SHIFT_MULTIPLIER,
  COLOR_PICKER_SV_STEP
} from '../../../constants/color-picker'
import { Hsv, hexToRgbaCssString, hsvToHex, normalizeHex } from '../../../utils/colors'
import { useLabels } from '../../../providers/LabelsProvider'
import Tooltip from '../../Tooltip'
import {
  AlphaField,
  AlphaInput,
  AlphaSlider,
  AlphaSuffix,
  AlphaThumb,
  CopyButton,
  HexField,
  HexInput,
  HexPrefix,
  HueSlider,
  HueThumb,
  PickerPanel,
  PresetSwatch,
  Presets,
  PreviewSwatch,
  SaturationArea,
  SaturationThumb,
  ValueRow
} from './ColorInput.styles'

/** Applies what was typed in the hex and alpha fields but not committed yet */
export type CommitDrafts = () => void

type Props = {
  commitDraftsRef: MutableRefObject<CommitDrafts | undefined>
  hsv: Hsv
  /** Called for every step of a drag */
  onChange: (hsv: Hsv) => void
  /** Called with a typed or picked color */
  onHexCommit: (hex: string) => void
  /** 0-100; the alpha controls are only shown when `onAlphaChange` is provided */
  alpha?: number
  onAlphaChange?: (alpha: number) => void
  onAlphaCommit: (alpha: number) => void
}

/** Calls `onMove` with the pointer position relative to the element (0-1 on both axes) while dragging */
const usePointerDrag = (onMove: (x: number, y: number) => void) => {
  const handleMove = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    onMove(clamp((event.clientX - rect.left) / rect.width, 0, 1), clamp((event.clientY - rect.top) / rect.height, 0, 1))
  }

  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.focus()
      handleMove(event)
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        handleMove(event)
      }
    }
  }
}

const keyDelta = (event: React.KeyboardEvent, step: number) => {
  const amount = event.shiftKey ? step * COLOR_PICKER_SHIFT_MULTIPLIER : step
  switch (event.key) {
    case 'ArrowLeft':
      return {
        x: -amount,
        y: 0
      }
    case 'ArrowRight':
      return {
        x: amount,
        y: 0
      }
    case 'ArrowUp':
      return {
        x: 0,
        y: amount
      }
    case 'ArrowDown':
      return {
        x: 0,
        y: -amount
      }
    default:
      return null
  }
}

const ColorPicker = ({
  commitDraftsRef,
  hsv,
  onChange,
  onHexCommit,
  alpha = 100,
  onAlphaChange,
  onAlphaCommit
}: Props) => {
  const labels = useLabels()
  const hex = hsvToHex(hsv)
  const rgba = hexToRgbaCssString(hex, alpha)
  const [hexDraft, setHexDraft] = useState(hex.slice(1).toUpperCase())
  const isEditingHex = useRef(false)
  const [alphaDraft, setAlphaDraft] = useState(String(alpha))
  const isEditingAlpha = useRef(false)
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timeout = setTimeout(() => setIsCopied(false), COLOR_PICKER_COPIED_FEEDBACK_MS)
    return () => clearTimeout(timeout)
  }, [isCopied])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase())
      setIsCopied(true)
    } catch {
      // Clipboard access can be denied; nothing useful to show beyond not confirming
    }
  }

  useEffect(() => {
    if (!isEditingHex.current) {
      setHexDraft(hex.slice(1).toUpperCase())
    }
  }, [hex])

  useEffect(() => {
    if (!isEditingAlpha.current) {
      setAlphaDraft(String(alpha))
    }
  }, [alpha])

  const changeAlpha = (next: number) => onAlphaChange?.(Math.round(clamp(next, 0, 100)))

  const saturationDrag = usePointerDrag((x, y) =>
    onChange({
      ...hsv,
      s: x,
      v: 1 - y
    })
  )
  const hueDrag = usePointerDrag((x) =>
    onChange({
      ...hsv,
      h: x * 360
    })
  )

  const alphaDrag = usePointerDrag((x) => changeAlpha(x * 100))

  const handleSaturationKeyDown = (event: React.KeyboardEvent) => {
    const delta = keyDelta(event, COLOR_PICKER_SV_STEP)
    if (!delta) return
    event.preventDefault()
    onChange({
      ...hsv,
      s: clamp(hsv.s + delta.x, 0, 1),
      v: clamp(hsv.v + delta.y, 0, 1)
    })
  }

  const handleHueKeyDown = (event: React.KeyboardEvent) => {
    const delta = keyDelta(event, COLOR_PICKER_HUE_STEP)
    if (!delta) return
    event.preventDefault()
    onChange({
      ...hsv,
      h: clamp(hsv.h + delta.x + delta.y, 0, 360)
    })
  }

  const handleAlphaKeyDown = (event: React.KeyboardEvent) => {
    const delta = keyDelta(event, COLOR_PICKER_ALPHA_STEP)
    if (!delta) return
    event.preventDefault()
    changeAlpha(alpha + delta.x + delta.y)
  }

  const commitAlphaDraft = () => {
    if (!isEditingAlpha.current) return
    isEditingAlpha.current = false

    const next = alphaDraft === '' ? alpha : clamp(Number(alphaDraft), 0, 100)
    setAlphaDraft(String(next))
    if (next !== alpha) onAlphaCommit(next)
  }

  const handleAlphaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    isEditingAlpha.current = true
    const draft = event.target.value.replace(/\D/g, '').slice(0, 3)
    setAlphaDraft(draft)

    if (draft !== '' && Number(draft) <= 100) {
      onAlphaCommit(Number(draft))
    }
  }

  const handleAlphaInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitAlphaDraft()
    }
  }

  const commitHexDraft = () => {
    if (!isEditingHex.current) return
    isEditingHex.current = false

    const next = normalizeHex(hexDraft) ?? hex
    setHexDraft(next.slice(1).toUpperCase())
    if (next !== hex) onHexCommit(next)
  }

  const handleHexChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    isEditingHex.current = true
    const draft = event.target.value.replace(/[^0-9a-f]/gi, '').slice(0, 6)
    setHexDraft(draft)

    // Apply complete 6-digit values live; shorthand (3-digit) is applied on blur/enter
    if (draft.length === 6) {
      onHexCommit(`#${draft.toLowerCase()}`)
    }
  }

  commitDraftsRef.current = () => {
    commitHexDraft()
    commitAlphaDraft()
  }

  // The fields can still be typed in while the picker fades out
  useLayoutEffect(
    () => () => {
      commitDraftsRef.current?.()
      commitDraftsRef.current = undefined
    },
    [commitDraftsRef]
  )

  // A pasted color (e.g. "#FF6600" from the copy button) replaces the whole value rather than merging with the current text
  const handleHexPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const normalized = normalizeHex(event.clipboardData.getData('text'))
    if (!normalized) return
    event.preventDefault()
    isEditingHex.current = false
    setHexDraft(normalized.slice(1).toUpperCase())
    onHexCommit(normalized)
  }

  const handleHexKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitHexDraft()
    }
  }

  return (
    <PickerPanel data-testid="color-picker">
      <SaturationArea
        $hue={hsv.h}
        tabIndex={0}
        role="slider"
        aria-label={labels.saturationAndBrightness}
        aria-valuetext={labels.saturationAndBrightnessValue(Math.round(hsv.s * 100), Math.round(hsv.v * 100))}
        onKeyDown={handleSaturationKeyDown}
        {...saturationDrag}
      >
        <SaturationThumb
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            backgroundColor: hex
          }}
        />
      </SaturationArea>
      <HueSlider
        tabIndex={0}
        role="slider"
        aria-label={labels.hue}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        onKeyDown={handleHueKeyDown}
        {...hueDrag}
      >
        <HueThumb
          style={{
            left: `${(hsv.h / 360) * 100}%`,
            backgroundColor: `hsl(${hsv.h} 100% 50%)`
          }}
        />
      </HueSlider>
      {onAlphaChange && (
        <AlphaSlider
          tabIndex={0}
          role="slider"
          aria-label={labels.alpha}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={alpha}
          aria-valuetext={`${alpha}%`}
          onKeyDown={handleAlphaKeyDown}
          style={{ '--slider-color': hex } as React.CSSProperties}
          {...alphaDrag}
        >
          <AlphaThumb
            style={
              {
                left: `${alpha}%`,
                '--swatch-color': rgba
              } as React.CSSProperties
            }
          />
        </AlphaSlider>
      )}
      <ValueRow>
        <PreviewSwatch style={{ '--swatch-color': rgba } as React.CSSProperties} />
        <HexField>
          <HexPrefix>#</HexPrefix>
          <HexInput
            aria-label={labels.hexColor}
            value={hexDraft}
            onChange={handleHexChange}
            onBlur={commitHexDraft}
            onKeyDown={handleHexKeyDown}
            onPaste={handleHexPaste}
            spellCheck={false}
          />
        </HexField>
        {onAlphaChange && (
          <AlphaField>
            <AlphaInput
              aria-label={labels.alphaPercentage}
              inputMode="numeric"
              value={alphaDraft}
              onChange={handleAlphaChange}
              onBlur={commitAlphaDraft}
              onKeyDown={handleAlphaInputKeyDown}
            />
            <AlphaSuffix>%</AlphaSuffix>
          </AlphaField>
        )}
        <Tooltip content={isCopied ? labels.copied : labels.copyHexCode}>
          <CopyButton
            type="button"
            aria-label={isCopied ? labels.copiedHexCode : labels.copyHexCode}
            $isCopied={isCopied}
            onClick={handleCopy}
          >
            {isCopied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
          </CopyButton>
        </Tooltip>
      </ValueRow>
      <Presets>
        {COLOR_PICKER_PRESETS.map((preset) => (
          <Tooltip key={preset} content={preset.toUpperCase()}>
            <PresetSwatch
              type="button"
              aria-label={labels.useColor(preset.toUpperCase())}
              $isSelected={preset === hex}
              style={{ backgroundColor: preset }}
              onClick={() => onHexCommit(preset)}
            />
          </Tooltip>
        ))}
      </Presets>
    </PickerPanel>
  )
}

export default ColorPicker
