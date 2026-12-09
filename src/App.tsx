import { Navigate, Route, Routes } from 'react-router-dom'

import AppLayout from './components/AppLayout'
import DashboardPage from './pages/DashboardPage'
import FamilyCalendarPage from './pages/FamilyCalendarPage'
import ShoppingListPage from './pages/ShoppingListPage'
import TasksPage from './pages/TasksPage'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="familienkalender" element={<FamilyCalendarPage />} />
        <Route path="aufgaben" element={<TasksPage />} />
        <Route path="einkaufsliste" element={<ShoppingListPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
