import { ReactNode, useState } from 'react'

type Props<T> = {
  initial: T
  children: (value: T, setValue: (value: T) => void) => ReactNode
}

/** Holds the value of a controlled component in a story. Remount it with a `key` to apply a new `initial` */
export const Stateful = <T,>({ initial, children }: Props<T>) => {
  const [value, setValue] = useState(initial)

  return children(value, setValue)
}
