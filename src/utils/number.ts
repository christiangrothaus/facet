export const roundToPrecision = (value: number, precision: number): number => {
  if (precision < 0) {
    throw new Error('Precision must be a non-negative integer')
  }

  return parseFloat(value.toFixed(precision))
}
