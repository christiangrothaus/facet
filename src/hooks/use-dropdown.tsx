import { useContext } from 'react'
import { DropdownContext } from '../components/Dropdown'

const useDropdown = () => {
  return useContext(DropdownContext)
}

export default useDropdown
