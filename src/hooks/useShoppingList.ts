import { useFamilyData } from '../state/useFamilyData'

function useShoppingList() {
  return useFamilyData().shoppingList
}

export default useShoppingList
