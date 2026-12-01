
import { Navigate, Route, Routes } from 'react-router-dom'

// Pages d'authentification
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'

// Structure principale de CareerTrack
import AppLayout from './components/layout/AppLayout.jsx'
import ApplicationRoutes from './routes/ApplicationRoutes.jsx'
import CompaniesPage from './pages/CompaniesPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import RemindersPage from './pages/RemindersPage.jsx'

export default function App() {
  return (
    <Routes>
      {/* Routes d'authentification */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Profil accessible uniquement après connexion */}
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        }
      />

      {/* Routes principales de CareerTrack */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications/*" element={<ApplicationRoutes />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/reminders" element={<RemindersPage />} />
      </Route>

      {/* Redirection des routes inconnues */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
