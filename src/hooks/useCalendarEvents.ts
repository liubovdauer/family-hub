import { useFamilyData } from '../state/useFamilyData'

function useCalendarEvents() {
  return useFamilyData().calendar
}

export default useCalendarEvents
