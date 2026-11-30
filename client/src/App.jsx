import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import ApplicationRoutes from './routes/ApplicationRoutes.jsx'
import CompaniesPage from './pages/CompaniesPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications/*" element={<ApplicationRoutes />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route
          path="/reminders"
          element={<PlaceholderPage title="Rappels" description="Les rappels et entretiens planifiés seront implémentés à l’étape suivante." />}
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
