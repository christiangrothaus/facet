import { useLayoutEffect, useRef } from 'react'

const settleCallbacks = new Set<() => void>()

/** Applies every value an input still holds back. Call it before layers move, because their fields are set by index */
export const settleInputs = () => settleCallbacks.forEach((settle) => settle())

/**
 * For an input that applies values late: `settle` applies the waiting one, if any, before layers move and when the
 * input is removed, which doesn't blur it. It must do nothing when it runs again before the next render.
 */
const useWaitingInput = (settle: () => void) => {
  const settleRef = useRef(settle)
  settleRef.current = settle

  // A layout effect, so the value reaches a closing form before the form's own cleanup saves it
  useLayoutEffect(() => {
    const settleLatest = () => settleRef.current()
    settleCallbacks.add(settleLatest)

    return () => {
      settleCallbacks.delete(settleLatest)
      settleLatest()
    }
  }, [])
}

export default useWaitingInput
