import { describe, expect, it } from 'vitest'
import { getSearchWords, matchesSearchWords } from '../search'

describe('search', () => {
  describe('getSearchWords', () => {
    it('should split the search into lowercase words', () => {
      expect(getSearchWords('  Dark   MODE ')).toEqual(['dark', 'mode'])
    })

    it('should return no words for a blank search', () => {
      expect(getSearchWords('   ')).toEqual([])
    })
  })

  describe('matchesSearchWords', () => {
    it('should match when every word appears in the text, in any order and case', () => {
      expect(matchesSearchWords('Use Hardware Acceleration', getSearchWords('accel hardware'))).toBe(true)
    })

    it('should not match when a word is missing', () => {
      expect(matchesSearchWords('Use Hardware Acceleration', getSearchWords('hardware theme'))).toBe(false)
    })

    it('should match everything when there are no words', () => {
      expect(matchesSearchWords('Theme', [])).toBe(true)
    })
  })
})
