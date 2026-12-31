import { XIcon } from 'lucide-react'
import { useLabels } from '../../providers/LabelsProvider'
import Button from '../Button'
import { useModalContext } from './Modal'
import { ModalHeaderWrapper } from './Modal.styles'

type ModalHeaderProps = {
  children?: React.ReactNode
}

export const ModalHeader = ({ children }: ModalHeaderProps) => {
  const { onClose, titleId } = useModalContext()
  const labels = useLabels()

  return (
    <ModalHeaderWrapper>
      <div id={titleId}>{children}</div>
      <Button variant="ghost" title={labels.close} onClick={onClose}>
        <XIcon size={20} />
      </Button>
    </ModalHeaderWrapper>
  )
}
