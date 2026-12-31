import { ReactElement, useState } from 'react'
import { flushSync } from 'react-dom'

/** For a component's `Tests` story: no snapshot of each test, and no accessibility check in the middle of an animation */
export const TEST_PARAMETERS = {
  chromatic: { disableSnapshot: true },
  a11y: { test: 'off' as const }
}

type Mount = (ui?: ReactElement) => Promise<unknown>

/** Calling `mount` again starts over. This lets a test change the element's props or remove it instead, like an app would */
export const mountRerenderable = async (mount: Mount, initialUi: ReactElement) => {
  let setUi: (ui: ReactElement | null) => void = () => {}

  const Host = () => {
    const [ui, setCurrentUi] = useState<ReactElement | null>(initialUi)
    setUi = setCurrentUi

    return ui
  }

  await mount(<Host />)

  return {
    rerender: (ui: ReactElement) => flushSync(() => setUi(ui)),
    unmount: () => flushSync(() => setUi(null))
  }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Adds the elements that layers render into, and returns the function that removes them */
export const addLayerRoots = (ids: string[]) => {
  const elements = ids.map((id) => {
    const element = document.createElement('div')
    element.id = id

    return document.body.appendChild(element)
  })

  return () => elements.forEach((element) => element.remove())
}

const STILL_FRAMES = 5

/** Waits for an element to have faded in and stopped moving, so that a snapshot or accessibility check sees its final look */
export const waitUntilStill = async (element: HTMLElement) => {
  let previousLook = ''
  let stillFrames = 0

  while (stillFrames < STILL_FRAMES) {
    await new Promise(requestAnimationFrame)

    const { top, left, width, height } = element.getBoundingClientRect()
    let opacity = 1
    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity)
    }

    const look = [top, left, width, height].join(' ')
    stillFrames = opacity === 1 && look === previousLook ? stillFrames + 1 : 0
    previousLook = look
  }
}
