import { describe, expect, it } from 'vitest'
import { roundToPrecision } from '../number'

describe('Number Util', () => {
  describe('roundToPrecision', () => {
    it('should round a number to the specified precision', () => {
      const result = roundToPrecision(1.234567, 2)
      expect(result).toBe(1.23)
    })

    it('should throw an error if precision is negative', () => {
      expect(() => roundToPrecision(1.234567, -2)).toThrow('Precision must be a non-negative integer')
    })

    it('should return the same number if precision is 0', () => {
      const result = roundToPrecision(1.234567, 0)
      expect(result).toBe(1)
    })

    it('should correct round a negative number', () => {
      const result = roundToPrecision(-1.234567, 2)
      expect(result).toBe(-1.23)
    })
  })
})
