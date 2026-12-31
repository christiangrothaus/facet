import { expect, fireEvent, fn, spyOn, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { sleep, TEST_PARAMETERS } from '../../../.storybook/test-utils'
import LabelsProvider from '../../providers/LabelsProvider'
import DropZone from './DropZone'

const meta = preview.meta({
  title: 'Inputs/DropZone',
  component: DropZone,
  args: {
    accept: 'image/png,image/jpeg',
    onFileChange: fn(),
    onError: fn()
  }
})

export const Default = meta.story()

export const WithLimits = meta.story({
  args: {
    maxSize: 1024 * 1024,
    maxResolution: {
      width: 1024,
      height: 1024
    }
  }
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Tests = meta.story({
  tags: ['!autodocs'],
  parameters: TEST_PARAMETERS
})

const ACCEPT = 'image/png, image/jpeg'

const MAX_RESOLUTION = {
  width: 8,
  height: 8
}

const createFile = (name = 'image.png', type = 'image/png', size = 1) => new File(['x'.repeat(size)], name, { type })

const createImage = async (width: number, height: number) => {
  const canvas = new OffscreenCanvas(width, height)
  canvas.getContext('2d')?.fillRect(0, 0, width, height)

  return new File([await canvas.convertToBlob()], 'image.png', { type: 'image/png' })
}

const createDataTransfer = (files: File[]) => {
  const dataTransfer = new DataTransfer()
  files.forEach((file) => dataTransfer.items.add(file))

  return dataTransfer
}

const getZone = (element: HTMLElement) => within(element).getByRole('button', { name: 'Click or Drop File' })

const getInput = (element: HTMLElement) => within(element).getByTestId<HTMLInputElement>('drop-zone-input')

const selectFiles = async (element: HTMLElement, files: File[]) => {
  getInput(element).files = createDataTransfer(files).files
  await fireEvent.change(getInput(element))
}

const dropFiles = (element: HTMLElement, files: File[]) =>
  fireEvent(
    getZone(element),
    new DragEvent('drop', {
      bubbles: true,
      cancelable: true,
      dataTransfer: createDataTransfer(files)
    })
  )

/** Without a user's click, the browser would refuse to open the picker */
const spyOnFilePicker = (element: HTMLElement) => spyOn(getInput(element), 'click').mockImplementation(() => {})

/** Files are all equal to `toHaveBeenCalledWith`, so this compares their names */
const expectFileNames = (onFileChange: ReturnType<typeof fn>, names: string[]) =>
  waitFor(() => expect(onFileChange.mock.calls.map(([files]) => files.map((file: File) => file.name))).toEqual([names]))

Tests.test('should render the text and a hint built from the limits', async ({ mount, canvasElement }) => {
  const canvas = await mount(
    <DropZone onFileChange={fn()} accept={ACCEPT} maxSize={1024} maxResolution={MAX_RESOLUTION} />
  )

  await expect(getZone(canvasElement)).toBeInTheDocument()
  await expect(canvas.getByText('PNG, JPEG · max 1 KB · 8×8')).toBeInTheDocument()
})

Tests.test('should hide the hint when an empty hint is passed', async ({ mount }) => {
  const canvas = await mount(<DropZone onFileChange={fn()} accept={ACCEPT} hint="" />)

  await expect(canvas.queryByText('PNG, JPEG')).not.toBeInTheDocument()
})

Tests.test('should call onFileChange with an accepted file', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} />)

  await selectFiles(canvasElement, [createFile('photo.png')])

  await expectFileNames(onFileChange, ['photo.png'])
})

Tests.test('should reject a file with the wrong type', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  const onError = fn()
  await mount(<DropZone onFileChange={onFileChange} onError={onError} accept={ACCEPT} />)

  await selectFiles(canvasElement, [createFile('notes.txt', 'text/plain')])

  await waitFor(() => expect(onError).toHaveBeenCalled())
  await expect(onFileChange).not.toHaveBeenCalled()
})

Tests.test('should reject a file that is too large', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  const onError = fn()
  await mount(<DropZone onFileChange={onFileChange} onError={onError} accept={ACCEPT} maxSize={2} />)

  await selectFiles(canvasElement, [createFile('image.png', 'image/png', 3)])

  await waitFor(() => expect(onError).toHaveBeenCalled())
  await expect(onFileChange).not.toHaveBeenCalled()
})

Tests.test('should only pass the first dropped file when multiple is off', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} />)

  await dropFiles(canvasElement, [createFile('a.png'), createFile('b.png')])

  await expectFileNames(onFileChange, ['a.png'])
})

Tests.test('should pass all dropped files when multiple is on', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} multiple />)

  await dropFiles(canvasElement, [createFile('a.png'), createFile('b.png')])

  await expectFileNames(onFileChange, ['a.png', 'b.png'])
})

Tests.test('should open the file picker with Enter and Space', async ({ mount, canvasElement, step }) => {
  for (const key of ['Enter', ' ']) {
    await step(`"${key}"`, async () => {
      await mount(<DropZone onFileChange={fn()} accept={ACCEPT} />)
      const openPicker = spyOnFilePicker(canvasElement)

      await fireEvent.keyDown(getZone(canvasElement), { key })

      await expect(openPicker).toHaveBeenCalledTimes(1)
    })
  }
})

Tests.test(
  'should clear the file without opening the picker when deleting',
  async ({ mount, canvasElement, userEvent }) => {
    const onFileChange = fn()
    const canvas = await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} src="data:image/png;base64," />)
    const openPicker = spyOnFilePicker(canvasElement)

    await userEvent.click(canvas.getByRole('button', { name: 'Delete' }))

    await expect(onFileChange).toHaveBeenCalledWith([])
    await expect(openPicker).not.toHaveBeenCalled()
  }
)

Tests.test('should ignore clicks, keys and drops when disabled', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} disabled />)
  const openPicker = spyOnFilePicker(canvasElement)

  await fireEvent.click(getZone(canvasElement))
  await fireEvent.keyDown(getZone(canvasElement), { key: 'Enter' })
  await dropFiles(canvasElement, [createFile()])
  await sleep(50)

  await expect(openPicker).not.toHaveBeenCalled()
  await expect(onFileChange).not.toHaveBeenCalled()
})

Tests.test(
  'should accept an image within the resolution limit and revoke the object URL',
  async ({ mount, canvasElement }) => {
    const revokeObjectURL = spyOn(URL, 'revokeObjectURL')
    const createObjectURL = spyOn(URL, 'createObjectURL')
    const onFileChange = fn()
    await mount(<DropZone onFileChange={onFileChange} accept={ACCEPT} maxResolution={MAX_RESOLUTION} />)

    await selectFiles(canvasElement, [await createImage(8, 8)])

    await waitFor(() => expect(onFileChange).toHaveBeenCalled())
    await expect(createObjectURL).toHaveBeenCalledTimes(1)
    await expect(revokeObjectURL).toHaveBeenCalledWith(createObjectURL.mock.results[0].value)
  }
)

Tests.test('should reject an image above the resolution limit', async ({ mount, canvasElement }) => {
  const onFileChange = fn()
  const onError = fn()
  await mount(<DropZone onFileChange={onFileChange} onError={onError} accept={ACCEPT} maxResolution={MAX_RESOLUTION} />)

  await selectFiles(canvasElement, [await createImage(9, 8)])

  await waitFor(() => expect(onError).toHaveBeenCalledWith(expect.stringContaining('resolution')))
  await expect(onFileChange).not.toHaveBeenCalled()
})

Tests.test('should reject an image that fails to load', async ({ mount, canvasElement }) => {
  const revokeObjectURL = spyOn(URL, 'revokeObjectURL')
  const createObjectURL = spyOn(URL, 'createObjectURL')
  const onFileChange = fn()
  const onError = fn()
  await mount(<DropZone onFileChange={onFileChange} onError={onError} accept={ACCEPT} maxResolution={MAX_RESOLUTION} />)

  // Not the content of an image
  await selectFiles(canvasElement, [createFile()])

  await waitFor(() => expect(onError).toHaveBeenCalledWith('Could not read image'))
  await expect(onFileChange).not.toHaveBeenCalled()
  await expect(revokeObjectURL).toHaveBeenCalledWith(createObjectURL.mock.results[0].value)
})

const GERMAN_LABELS = {
  dropFile: 'Datei auswählen',
  deleteFile: 'Löschen',
  maxFileSize: (size: string) => `höchstens ${size}`,
  fileSize: (bytes: number) => `${bytes} Byte`,
  fileGroup: (type: string) => `alle ${type}`,
  invalidFileType: (allowedTypes: string) => `Erlaubt: ${allowedTypes}`,
  fileTooLarge: (maxSize: string) => `Größer als ${maxSize}`,
  imageResolutionTooHigh: (width: number, height: number) => `Größer als ${width} mal ${height}`,
  unreadableImage: 'Nicht lesbar'
}

Tests.test('should show translated text, but prefer its own', async ({ mount }) => {
  const canvas = await mount(
    <LabelsProvider labels={GERMAN_LABELS}>
      <DropZone onFileChange={fn()} accept="video/*" maxSize={2} />
      <DropZone onFileChange={fn()} accept={ACCEPT} text="Custom" src="data:image/png;base64," />
    </LabelsProvider>
  )

  await expect(canvas.getByRole('button', { name: 'Datei auswählen' })).toBeInTheDocument()
  await expect(canvas.getByText('alle video · höchstens 2 Byte')).toBeInTheDocument()
  await expect(canvas.getByRole('button', { name: 'Custom' })).toBeInTheDocument()
  await expect(canvas.getByRole('button', { name: 'Löschen' })).toBeInTheDocument()
})

Tests.test('should pass English or translated errors to onError', async ({ mount, canvasElement, step }) => {
  const cases = [
    {
      file: createFile('notes.txt', 'text/plain'),
      english: 'Invalid file type\n Allowed: PNG, JPEG',
      german: 'Erlaubt: PNG, JPEG'
    },
    {
      file: createFile('image.png', 'image/png', 2048),
      english: 'File size exceeds the maximum limit of 1 KB',
      german: 'Größer als 1024 Byte'
    },
    {
      file: await createImage(9, 8),
      english: 'Image resolution exceeds the maximum limit of 8x8',
      german: 'Größer als 8 mal 8'
    },
    {
      file: createFile(),
      english: 'Could not read image',
      german: 'Nicht lesbar'
    }
  ]

  for (const { file, english, german } of cases) {
    for (const [labels, message] of [
      [{}, english],
      [GERMAN_LABELS, german]
    ] as const) {
      await step(message, async () => {
        const onError = fn()
        await mount(
          <LabelsProvider labels={labels}>
            <DropZone
              onFileChange={fn()}
              onError={onError}
              accept={ACCEPT}
              maxSize={1024}
              maxResolution={MAX_RESOLUTION}
            />
          </LabelsProvider>
        )

        await selectFiles(canvasElement, [file])

        await waitFor(() => expect(onError).toHaveBeenCalledWith(message))
      })
    }
  }
})
