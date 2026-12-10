import { useContext } from 'react'
import { AdminStoreContext } from '../context/adminStoreContext'

export function useAdmin() {
  return useContext(AdminStoreContext)
}
