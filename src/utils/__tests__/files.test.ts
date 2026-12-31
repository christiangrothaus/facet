import { describe, expect, it } from 'vitest'
import { describeAccept, getReadableFileSizeString, matchesAccept } from '../files'

const createFile = (name: string, type: string) => new File(['x'], name, { type })

describe('FilesUtil', () => {
  describe('getReadableFileSizeString', () => {
    it.each([
      [0, '0 Bytes'],
      [1024, '1 KB'],
      [1536, '1.50 KB'],
      [10 * 1024 * 1024, '10 MB']
    ])('should format %d as %s', (bytes, expected) => {
      expect(getReadableFileSizeString(bytes)).toBe(expected)
    })
  })

  describe('matchesAccept', () => {
    it('should match exact MIME types', () => {
      expect(matchesAccept(createFile('a.png', 'image/png'), 'image/png, image/jpeg')).toBe(true)
    })

    it('should not match by substring', () => {
      expect(matchesAccept(createFile('a', 'image/p'), 'image/png')).toBe(false)
    })

    it('should reject files without a type unless an extension matches', () => {
      expect(matchesAccept(createFile('a.txt', ''), 'image/png')).toBe(false)
      expect(matchesAccept(createFile('a.PNG', ''), 'image/png, .png')).toBe(true)
    })

    it('should match wildcards', () => {
      expect(matchesAccept(createFile('a.gif', 'image/gif'), 'image/*')).toBe(true)
      expect(matchesAccept(createFile('a.mp4', 'video/mp4'), 'image/*')).toBe(false)
    })

    it('should match everything for an empty accept', () => {
      expect(matchesAccept(createFile('a.txt', 'text/plain'), '')).toBe(true)
    })
  })

  describe('describeAccept', () => {
    it('should list readable, de-duplicated labels', () => {
      expect(describeAccept('image/png, image/jpg, .jpg, image/gif, video/*')).toBe('PNG, JPG, GIF, Videos')
    })

    it('should name groups with the passed function', () => {
      expect(describeAccept('image/png, video/*', (type) => `all ${type}`)).toBe('PNG, all video')
    })
  })
})
