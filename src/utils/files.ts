export const getReadableFileSizeString = (bytes: number): string => {
  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(2).replace(/\.00$/, '')} ${units[unitIndex]}`
}

const parseAccept = (accept: string): string[] =>
  accept
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean)

/** Whether a file matches an `<input accept>` string (MIME types, `type/*` wildcards and `.ext` entries) */
export const matchesAccept = (file: File, accept: string): boolean => {
  const entries = parseAccept(accept)
  if (entries.length === 0) return true

  const fileType = file.type.toLowerCase()
  const fileName = file.name.toLowerCase()

  return entries.some((entry) => {
    if (entry.startsWith('.')) return fileName.endsWith(entry)
    if (entry.endsWith('/*')) return fileType.startsWith(entry.slice(0, -1))
    return fileType === entry
  })
}

/** All files of a MIME type group, e.g. `video` → `Videos` */
export const nameFileGroup = (type: string): string => `${type.charAt(0).toUpperCase()}${type.slice(1)}s`

/** Readable form of an `<input accept>` string, e.g. `image/png, .gif, video/*` → `PNG, GIF, Videos` */
export const describeAccept = (accept: string, nameGroup = nameFileGroup): string => {
  const labels = parseAccept(accept).map((entry) => {
    if (entry.startsWith('.')) return entry.slice(1).toUpperCase()
    const [type, subtype] = entry.split('/')
    if (subtype === '*') return nameGroup(type)
    return (subtype ?? type).toUpperCase()
  })

  return [...new Set(labels)].join(', ')
}
