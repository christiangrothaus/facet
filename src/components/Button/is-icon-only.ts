import { Children, Fragment, isValidElement, ReactElement, ReactNode } from 'react'

type ParentElement = ReactElement<{ children?: ReactNode }>

const hasText = (node: ReactNode): boolean =>
  Children.toArray(node).some((child) =>
    isValidElement(child) ? hasText((child as ParentElement).props.children) : String(child).trim() !== ''
  )

const hasElement = (node: ReactNode): boolean =>
  Children.toArray(node).some(
    (child) => isValidElement(child) && (child.type !== Fragment || hasElement((child as ParentElement).props.children))
  )

/** Whether there is an element and no text. Text that a component renders by itself can't be seen here */
export const isIconOnly = (children: ReactNode) => hasElement(children) && !hasText(children)
