import ActivityList from '../components/dashboard/ActivityList'
import OpenTasksList from '../components/dashboard/OpenTasksList'
import SummaryCard from '../components/dashboard/SummaryCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import useCalendarEvents from '../hooks/useCalendarEvents'
import useShoppingList from '../hooks/useShoppingList'
import useTasks from '../hooks/useTasks'
import { getLocalDateKey } from '../utils/calendarDateUtils'
import { getOccurrencesForRange } from '../utils/calendarRecurrence'
import { sortTasksByDueDate } from '../utils/taskUtils'

function DashboardPage() {
  const now = new Date()
  const {
    events,
    exceptions,
    error: calendarError,
    isLoading: isCalendarLoading,
  } = useCalendarEvents()
  const { tasks, error: taskError, isLoading: areTasksLoading } = useTasks()
  const {
    items: shoppingItems,
    error: shoppingListError,
    isLoading: isShoppingListLoading,
  } = useShoppingList()
  const isLoading = isCalendarLoading || areTasksLoading || isShoppingListLoading
  const todayKey = getLocalDateKey(now)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const endOfDashboardRange = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 7,
  )
  const occurrences = getOccurrencesForRange(
    events,
    exceptions,
    startOfToday,
    endOfDashboardRange,
  )

  const todayEvents = occurrences
    .filter((occurrence) => getLocalDateKey(new Date(occurrence.event.startsAt)) === todayKey)
    .map((occurrence) => occurrence.event)
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt))

  const upcomingEvents = occurrences
    .filter((occurrence) => getLocalDateKey(new Date(occurrence.event.startsAt)) > todayKey)
    .map((occurrence) => occurrence.event)
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt))

  const openTasks = sortTasksByDueDate(tasks.filter((task) => task.status === 'open'))
  const nextOpenTasks = openTasks.slice(0, 3)
  const openShoppingItemCount = shoppingItems.filter((item) => item.status === 'open').length

  return (
    <div className="dashboard-page" aria-busy={isLoading}>
      <WelcomeBanner now={now} />
      {calendarError && <p className="calendar-storage-error" role="alert">{calendarError}</p>}
      {taskError && <p className="calendar-storage-error" role="alert">{taskError}</p>}
      {shoppingListError && (
        <p className="calendar-storage-error" role="alert">{shoppingListError}</p>
      )}

      {isLoading ? (
        <p className="family-data-loading" role="status">Familienübersicht wird geladen …</p>
      ) : (
        <>
          <section className="summary-grid" aria-label="Familienübersicht">
            <SummaryCard
              label="Heutige Termine"
              value={todayEvents.length}
              description="für heute geplant"
              to="/familienkalender"
              icon={
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
                  <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h.01M12 13h.01" />
                </svg>
              }
            />
            <SummaryCard
              label="Offene Aufgaben"
              value={openTasks.length}
              description="noch zu erledigen"
              to="/aufgaben"
              icon={
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 5.5h14v15H5zM8 3.5v4M16 3.5v4M8 12l2 2 5-5M8 17h8" />
                </svg>
              }
            />
            <SummaryCard
              label="Kommende Aktivitäten"
              value={upcomingEvents.length}
              description="in den nächsten Tagen"
              to="/familienkalender"
              icon={
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
                </svg>
              }
            />
            <SummaryCard
              label="Einkaufsliste"
              value={openShoppingItemCount}
              description="offene Artikel"
              to="/einkaufsliste"
              icon={
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 8h14l1 12H4L5 8Z" />
                  <path d="M9 9V6a3 3 0 0 1 6 0v3M9 13h.01M15 13h.01" />
                </svg>
              }
            />
          </section>

          <div className="dashboard-sections">
            <ActivityList
              title="Tagesübersicht"
              events={todayEvents}
              emptyMessage="Heute stehen noch keine Termine an. Genießt die freie Zeit!"
            />
            <div className="dashboard-side-sections">
              <OpenTasksList
                tasks={nextOpenTasks}
                totalOpenCount={openTasks.length}
                emptyMessage="Alles erledigt – wunderbar!"
              />
              <ActivityList
                title="Kommende Aktivitäten"
                events={upcomingEvents}
                emptyMessage="Es sind noch keine Aktivitäten geplant."
                showDate
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
