/** Tailwind-compatible spacing: space(4) === '1rem' (same as p-4, gap-4, ...) */
export const space = (n: number) => `${n * 0.25}rem`

/** Same as Tailwind's `color/opacity` modifier, e.g. alpha(theme.colors.neutral[90], 10) for bg-neutral-90/10 */
export const alpha = (color: string, percent: number) => `color-mix(in oklab, ${color} ${percent}%, transparent)`
