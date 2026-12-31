import { ModalFooterWrapper } from './Modal.styles'

type ModalFooterProps = {
  children?: React.ReactNode
}

export const ModalFooter = ({ children }: ModalFooterProps) => {
  return <ModalFooterWrapper>{children}</ModalFooterWrapper>
}
