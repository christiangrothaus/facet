import { ImageUpIcon, XIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { UiLabels, useLabels } from '../../providers/LabelsProvider'
import { describeAccept, matchesAccept } from '../../utils/files'
import {
  DeleteFileButton,
  DropZoneContent,
  DropZoneHint,
  DropZoneIcon,
  DropZonePreview,
  DropZoneText,
  StyledDropZone
} from './DropZone.styles'

type Resolution = {
  width: number
  height: number
}

export type DropZoneProps = {
  onFileChange: (files: File[]) => void
  /** Gets the message to show when a file is rejected */
  onError?: (message: string) => void
  src?: string
  maxSize?: number
  maxResolution?: Resolution
  /** Defaults to the `dropFile` label */
  text?: string
  /** Secondary line under the text. Defaults to the accepted types and limits; pass `''` to hide it. */
  hint?: string
  className?: string
  accept: string
  multiple?: boolean
  disabled?: boolean
}

const buildHint = (labels: UiLabels, accept: string, maxSize?: number, maxResolution?: Resolution) =>
  [
    describeAccept(accept, labels.fileGroup),
    maxSize && labels.maxFileSize(labels.fileSize(maxSize)),
    maxResolution && `${maxResolution.width}×${maxResolution.height}`
  ]
    .filter(Boolean)
    .join(' · ')

const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes('Files')

const DropZone = ({
  src,
  onFileChange,
  onError,
  text: customText,
  hint,
  className,
  accept,
  multiple,
  maxSize,
  maxResolution,
  disabled
}: DropZoneProps) => {
  const labels = useLabels()
  const text = customText ?? labels.dropFile
  const fileInputRef = useRef<HTMLInputElement>(null)
  // dragenter/dragleave also fire for child elements, so count them to know when the cursor really left
  const dragDepthRef = useRef(0)
  const [isDraggingOver, setIsDraggingOver] = useState(false)

  const resetDragState = () => {
    dragDepthRef.current = 0
    setIsDraggingOver(false)
  }

  const resetInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const openFilePicker = () => {
    if (!disabled) {
      fileInputRef.current?.click()
    }
  }

  const validateResolution = (file: File): Promise<void> => {
    if (!maxResolution || !file.type.startsWith('image/')) {
      return Promise.resolve()
    }

    return new Promise<void>((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => {
        URL.revokeObjectURL(url)
        if (img.width > maxResolution.width || img.height > maxResolution.height) {
          reject(new Error(labels.imageResolutionTooHigh(maxResolution.width, maxResolution.height)))
        } else {
          resolve()
        }
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error(labels.unreadableImage))
      }
      img.src = url
    })
  }

  const validateFile = async (file: File): Promise<boolean> => {
    if (!matchesAccept(file, accept)) {
      onError?.(labels.invalidFileType(describeAccept(accept, labels.fileGroup)))
      return false
    }
    if (maxSize && file.size > maxSize) {
      onError?.(labels.fileTooLarge(labels.fileSize(maxSize)))
      return false
    }
    try {
      await validateResolution(file)
    } catch (error) {
      if (error instanceof Error) {
        onError?.(error.message)
      }
      return false
    }

    return true
  }

  const processFiles = async (files: File[]) => {
    const selectedFiles = multiple ? files : files.slice(0, 1)
    if (selectedFiles.length === 0) return

    for (const file of selectedFiles) {
      if (!(await validateFile(file))) {
        return
      }
    }

    onFileChange(selectedFiles)
  }

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    if (disabled || !hasFiles(e)) return
    e.preventDefault()
    dragDepthRef.current++
    setIsDraggingOver(true)
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (disabled || !hasFiles(e)) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = () => {
    if (dragDepthRef.current === 0) return
    dragDepthRef.current--
    if (dragDepthRef.current === 0) {
      setIsDraggingOver(false)
    }
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    resetDragState()
    if (disabled) return

    await processFiles(Array.from(e.dataTransfer.files))
  }

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    // Reset so picking the same file again still fires a change
    resetInput()

    await processFiles(files)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Ignore keys from the delete button inside the zone
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openFilePicker()
    }
  }

  const handleFileDelete = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    onFileChange([])
    resetInput()
  }

  const hintText = hint ?? buildHint(labels, accept, maxSize, maxResolution)

  return (
    <StyledDropZone
      $isDraggingOver={isDraggingOver}
      $disabled={disabled}
      className={className}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={text}
      aria-disabled={disabled}
      onDragEnter={handleDragEnter}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={openFilePicker}
      onKeyDown={handleKeyDown}
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleInputChange}
        // The programmatic click would otherwise bubble back to the zone and reopen the picker
        onClick={(e) => e.stopPropagation()}
        accept={accept}
        hidden
        multiple={multiple}
        disabled={disabled}
        data-testid="drop-zone-input"
      />
      {src ? (
        <DropZonePreview src={src} alt="" />
      ) : (
        <DropZoneContent>
          <DropZoneIcon>
            <ImageUpIcon />
          </DropZoneIcon>
          <DropZoneText>{text}</DropZoneText>
          {hintText && <DropZoneHint>{hintText}</DropZoneHint>}
        </DropZoneContent>
      )}
      {src && !disabled && (
        <DeleteFileButton title={labels.deleteFile} onClick={handleFileDelete}>
          <XIcon />
        </DeleteFileButton>
      )}
    </StyledDropZone>
  )
}

export default DropZone
