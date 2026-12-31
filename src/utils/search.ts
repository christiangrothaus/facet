/** Splits a search into its lowercase words */
export const getSearchWords = (search: string): Array<string> => search.toLowerCase().split(/\s+/).filter(Boolean)

/** Whether every word of the search (from `getSearchWords`) appears somewhere in the text */
export const matchesSearchWords = (text: string, words: Array<string>): boolean => {
  const lowerCaseText = text.toLowerCase()
  return words.every((word) => lowerCaseText.includes(word))
}
