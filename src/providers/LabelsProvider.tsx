import { defaults } from 'lodash'
import { createContext, ReactNode, useContext, useMemo } from 'react'
import { getReadableFileSizeString, nameFileGroup } from '../utils/files'

/** The built-in text of the components, for an app that shows them in another language */
export type UiLabels = {
  /** Close button of a modal */
  close: string
  /** Close button of a notification */
  dismissNotification: string
  /** Read out for the count of notifications that wait behind the shown one */
  moreNotifications: (count: number) => string
  /** Step buttons of a number input */
  increase: string
  decrease: string
  /** Name of a star in a rating */
  stars: (count: number) => string
  /** Name of the area in the color picker that sets saturation and brightness */
  saturationAndBrightness: string
  /** Read out as the value of that area, both from 0 to 100 */
  saturationAndBrightnessValue: (saturation: number, brightness: number) => string
  /** Hue slider of the color picker */
  hue: string
  /** Opacity slider of the color picker */
  alpha: string
  /** Text field for the opacity */
  alphaPercentage: string
  /** Text field for the color */
  hexColor: string
  /** Name and tooltip of the copy button */
  copyHexCode: string
  /** Name of the copy button after copying */
  copiedHexCode: string
  /** Tooltip of the copy button after copying */
  copied: string
  /** Name of a preset color, e.g. `#FF0000` */
  useColor: (hex: string) => string
  /** Text of a drop zone without a `text` */
  dropFile: string
  /** Button that removes the file of a drop zone */
  deleteFile: string
  /** Size limit in the hint of a drop zone, with a size from `fileSize` */
  maxFileSize: (size: string) => string
  /** A readable file size, e.g. `1.50 KB` */
  fileSize: (bytes: number) => string
  /** All files of a MIME type group, e.g. `Videos` for `video` */
  fileGroup: (type: string) => string
  /** Errors of a drop zone, passed to its `onError` */
  invalidFileType: (allowedTypes: string) => string
  fileTooLarge: (maxSize: string) => string
  imageResolutionTooHigh: (maxWidth: number, maxHeight: number) => string
  unreadableImage: string
}

export const DEFAULT_UI_LABELS: UiLabels = {
  close: 'Close',
  dismissNotification: 'Dismiss notification',
  moreNotifications: (count) => `${count} more ${count === 1 ? 'notification' : 'notifications'}`,
  increase: 'Increase',
  decrease: 'Decrease',
  stars: (count) => `${count} ${count === 1 ? 'star' : 'stars'}`,
  saturationAndBrightness: 'Saturation and brightness',
  saturationAndBrightnessValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
  hue: 'Hue',
  alpha: 'Alpha',
  alphaPercentage: 'Alpha percentage',
  hexColor: 'Hex color',
  copyHexCode: 'Copy hex code',
  copiedHexCode: 'Copied hex code',
  copied: 'Copied!',
  useColor: (hex) => `Use ${hex}`,
  dropFile: 'Click or Drop File',
  deleteFile: 'Delete',
  maxFileSize: (size) => `max ${size}`,
  fileSize: getReadableFileSizeString,
  fileGroup: nameFileGroup,
  invalidFileType: (allowedTypes) => `Invalid file type\n Allowed: ${allowedTypes}`,
  fileTooLarge: (maxSize) => `File size exceeds the maximum limit of ${maxSize}`,
  imageResolutionTooHigh: (maxWidth, maxHeight) =>
    `Image resolution exceeds the maximum limit of ${maxWidth}x${maxHeight}`,
  unreadableImage: 'Could not read image'
}

const LabelsContext = createContext<UiLabels>(DEFAULT_UI_LABELS)

/** The built-in text of the components, in English without a `LabelsProvider` */
export const useLabels = () => useContext(LabelsContext)

type Props = {
  /** Replaces the English text; what is left out stays English. Keep the object stable between renders */
  labels: Partial<UiLabels>
  children: ReactNode
}

/** Translates the built-in text of the components inside it */
const LabelsProvider = ({ labels, children }: Props) => {
  const value = useMemo<UiLabels>(() => defaults({}, labels, DEFAULT_UI_LABELS), [labels])

  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}

export default LabelsProvider
