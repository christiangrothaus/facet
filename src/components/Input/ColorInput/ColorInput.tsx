import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useInteractions,
  useRole
} from '@floating-ui/react'
import { debounce } from 'lodash'
import { AnimatePresence } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { COLOR_PICKER_CHANGE_DEBOUNCE_MS } from '../../../constants/color-picker'
import { Hsv, hexToHsv, hexToRgbaCssString, hsvToHex, normalizeHex } from '../../../utils/colors'
import useControlLabel from '../../../hooks/use-control-label'
import useWaitingInput from '../../../hooks/use-waiting-input'
import { theme } from '../../../styles'
import Label from '../../Label'
import Tooltip from '../../Tooltip'
import { InputBaseProps } from '../Input.types'
import { ColorInputWrapper, ColorTrigger, PickerPopover } from './ColorInput.styles'
import ColorPicker, { CommitDrafts } from './ColorPicker'

export type ColorInputProps = InputBaseProps<string> & {
  /** Opacity from 0 to 100; only shown and editable together with `onAlphaChange` */
  alpha?: number
  /** Called with the new opacity; adds the opacity controls to the picker */
  onAlphaChange?: (alpha: number) => void
  /** Shows the input dimmed and keeps the picker from opening */
  disabled?: boolean
}

const ColorInputBase = ({
  value,
  onChange,
  alpha = 100,
  onAlphaChange,
  className,
  name,
  disabled,
  label,
  'aria-label': ariaLabel
}: ColorInputProps) => {
  const { labelId, isNamedByLabel } = useControlLabel({
    label,
    'aria-label': ariaLabel
  })
  const triggerId = useId()
  // The debounced functions are created once, so they call the latest callbacks through a ref. Those always belong to
  // the same field, because another field name (e.g. of the next selected layer) remounts the input
  const callbacks = useRef({
    onChange,
    onAlphaChange
  })
  callbacks.current = {
    onChange,
    onAlphaChange
  }
  const [debouncedOnChange] = useState(() =>
    debounce((next: string) => callbacks.current.onChange(next), COLOR_PICKER_CHANGE_DEBOUNCE_MS, {
      maxWait: COLOR_PICKER_CHANGE_DEBOUNCE_MS
    })
  )
  const [debouncedOnAlphaChange] = useState(() =>
    debounce((next: number) => callbacks.current.onAlphaChange?.(next), COLOR_PICKER_CHANGE_DEBOUNCE_MS, {
      maxWait: COLOR_PICKER_CHANGE_DEBOUNCE_MS
    })
  )
  const commitDraftsRef = useRef<CommitDrafts>()
  const [isOpen, setIsOpen] = useState(false)
  // Kept as HSV locally so hue/saturation survive passing through black/white/greys
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(value))
  const hex = hsvToHex(hsv)
  const [localAlpha, setLocalAlpha] = useState(alpha)
  const hasAlpha = Boolean(onAlphaChange)
  const displayAlpha = hasAlpha ? localAlpha : 100
  const valueText = hasAlpha ? `${hex.toUpperCase()} ${displayAlpha}%` : hex.toUpperCase()

  useEffect(() => {
    const normalized = normalizeHex(value)
    if (normalized && normalized !== hsvToHex(hsv)) {
      setHsv(hexToHsv(normalized))
    }
    // Only resync when the value changes from outside, not on every local HSV change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  useEffect(() => {
    setLocalAlpha(alpha)
  }, [alpha])

  const settle = () => {
    commitDraftsRef.current?.()
    debouncedOnChange.flush()
    debouncedOnAlphaChange.flush()
  }

  useWaitingInput(settle)

  // In a modal, Escape closes the open picker first
  const nodeId = useFloatingNodeId()
  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: (open) => {
      setIsOpen(open)
      // Escape applies what was typed, like clicking outside: the focused field is removed without a blur
      if (!open) settle()
    },
    placement: 'bottom-start',
    // Fixed so the portaled popover never adds to the document's scroll size (absolute did, flashing scrollbars on open)
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })]
  })

  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context, { enabled: !disabled }),
    useDismiss(context),
    useRole(context, { role: 'dialog' })
  ])

  const handleHsvChange = (next: Hsv) => {
    setHsv(next)
    debouncedOnChange(hsvToHex(next))
  }

  // Only dragging waits; a chosen color replaces a dragged one that is still waiting
  const handleHexCommit = (next: string) => {
    setHsv(hexToHsv(next))
    debouncedOnChange.cancel()
    onChange(next)
  }

  const handleAlphaChange = (next: number) => {
    setLocalAlpha(next)
    debouncedOnAlphaChange(next)
  }

  const handleAlphaCommit = (next: number) => {
    setLocalAlpha(next)
    debouncedOnAlphaChange.cancel()
    onAlphaChange?.(next)
  }

  return (
    <ColorInputWrapper className={className}>
      {label && <Label id={labelId}>{label}</Label>}
      <Tooltip content={valueText} disabled={isOpen}>
        <ColorTrigger
          ref={refs.setReference}
          type="button"
          name={name}
          value={hex}
          disabled={disabled}
          $isOpen={isOpen}
          id={triggerId}
          aria-label={ariaLabel ? `${ariaLabel}: ${valueText}` : valueText}
          // With itself, so the color is part of the name
          aria-labelledby={isNamedByLabel ? `${labelId} ${triggerId}` : undefined}
          data-testid="color-input-trigger"
          style={{ '--swatch-color': hexToRgbaCssString(hex, displayAlpha) } as React.CSSProperties}
          {...getReferenceProps()}
        />
      </Tooltip>
      <FloatingNode id={nodeId}>
        <FloatingPortal>
          <AnimatePresence>
            {isOpen && (
              <FloatingFocusManager context={context} modal={false} initialFocus={-1}>
                <div
                  ref={refs.setFloating}
                  style={{
                    ...floatingStyles,
                    zIndex: theme.zIndices.dropdown
                  }}
                  // The trigger's name includes the color, for when no label names the picker
                  aria-labelledby={isNamedByLabel ? labelId : triggerId}
                  {...getFloatingProps()}
                >
                  <PickerPopover
                    initial={{
                      opacity: 0,
                      scale: 0.95,
                      y: -4
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                      y: -4
                    }}
                    transition={{ duration: 0.12 }}
                  >
                    <ColorPicker
                      commitDraftsRef={commitDraftsRef}
                      hsv={hsv}
                      onChange={handleHsvChange}
                      onHexCommit={handleHexCommit}
                      alpha={displayAlpha}
                      onAlphaChange={hasAlpha ? handleAlphaChange : undefined}
                      onAlphaCommit={handleAlphaCommit}
                    />
                  </PickerPopover>
                </div>
              </FloatingFocusManager>
            )}
          </AnimatePresence>
        </FloatingPortal>
      </FloatingNode>
    </ColorInputWrapper>
  )
}

/** Remounted for another field name, so that a change or draft of the previous field can't end up in the next one */
const ColorInput = (props: ColorInputProps) => <ColorInputBase key={props.name} {...props} />

export default ColorInput
