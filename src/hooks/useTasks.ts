import { useFamilyData } from '../state/useFamilyData'

function useTasks() {
  return useFamilyData().tasks
}

export default useTasks
