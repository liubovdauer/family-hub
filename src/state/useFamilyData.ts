import { useContext } from 'react'

import { FamilyDataContext } from './FamilyDataContext'

export function useFamilyData() {
  const context = useContext(FamilyDataContext)
  if (!context) {
    throw new Error('FamilyDataProvider fehlt in der App-Hierarchie.')
  }
  return context
}
