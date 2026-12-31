import { describe, expect, it } from 'vitest'
import { hexToHsv, hexToRgb, hexToRgbaCssString, hsvToHex, normalizeHex } from '../colors'

describe('ColorsUtil', () => {
  describe('hexToRgb', () => {
    it.each([
      [
        '#000000',
        {
          r: 0,
          g: 0,
          b: 0
        }
      ],
      [
        '#FFFFFF',
        {
          r: 255,
          g: 255,
          b: 255
        }
      ],
      [
        '#FF0000',
        {
          r: 255,
          g: 0,
          b: 0
        }
      ],
      [
        '#00FF00',
        {
          r: 0,
          g: 255,
          b: 0
        }
      ],
      [
        '#0000FF',
        {
          r: 0,
          g: 0,
          b: 255
        }
      ],
      [
        '#FF00FF',
        {
          r: 255,
          g: 0,
          b: 255
        }
      ],
      [
        '#00FFFF',
        {
          r: 0,
          g: 255,
          b: 255
        }
      ],
      [
        '#FFFF00',
        {
          r: 255,
          g: 255,
          b: 0
        }
      ]
    ])('should correctly convert %s to rgb', (hex, expected) => {
      const result = hexToRgb(hex)
      expect(result).toEqual(expected)
    })
  })

  describe('hexToRgbaCssString', () => {
    it.each([
      ['#000000', 50, 'rgba(0, 0, 0, 0.5)'],
      ['#FFFFFF', 20, 'rgba(255, 255, 255, 0.2)'],
      ['#FF0000', 23, 'rgba(255, 0, 0, 0.23)'],
      ['#00FF00', 98, 'rgba(0, 255, 0, 0.98)'],
      ['#0000FF', 50, 'rgba(0, 0, 255, 0.5)'],
      ['#FF00FF', 50, 'rgba(255, 0, 255, 0.5)'],
      ['#00FFFF', 50, 'rgba(0, 255, 255, 0.5)'],
      ['#FFFF00', 0, 'rgba(255, 255, 0, 0)']
    ])('should correctly convert %s to rgba', (hex, alpha, expected) => {
      const result = hexToRgbaCssString(hex, alpha)
      expect(result).toEqual(expected)
    })
  })
})

describe('ColorsUtil HSV/hex helpers', () => {
  describe('normalizeHex', () => {
    it.each([
      ['#FF0000', '#ff0000'],
      ['ff0000', '#ff0000'],
      ['#abc', '#aabbcc'],
      ['  #00Ff00 ', '#00ff00'],
      ['#ff00', null],
      ['#gggggg', null],
      ['', null]
    ])('should normalize %s to %s', (hex, expected) => {
      expect(normalizeHex(hex)).toBe(expected)
    })
  })

  describe('hexToHsv / hsvToHex', () => {
    it.each([
      [
        '#000000',
        {
          h: 0,
          s: 0,
          v: 0
        }
      ],
      [
        '#ffffff',
        {
          h: 0,
          s: 0,
          v: 1
        }
      ],
      [
        '#ff0000',
        {
          h: 0,
          s: 1,
          v: 1
        }
      ],
      [
        '#00ff00',
        {
          h: 120,
          s: 1,
          v: 1
        }
      ],
      [
        '#0000ff',
        {
          h: 240,
          s: 1,
          v: 1
        }
      ]
    ])('should convert %s to hsv', (hex, expected) => {
      expect(hexToHsv(hex)).toEqual(expected)
    })

    it.each(['#000000', '#ffffff', '#ff6600', '#8b00ff', '#0088ff', '#ffd700', '#123456'])(
      'should round-trip %s',
      (hex) => {
        expect(hsvToHex(hexToHsv(hex))).toBe(hex)
      }
    )
  })
})
