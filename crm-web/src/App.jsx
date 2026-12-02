import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth, RequirePerm } from './auth/Guards'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import LoyaltyPage from './pages/LoyaltyPage'
import RolesPage from './pages/RolesPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth><Layout /></RequireAuth>}>
            <Route path="/" element={<RequirePerm perm="dashboard.view"><LoyaltyPage /></RequirePerm>} />
            <Route path="/loyalty" element={<RequirePerm perm="loyalty.view"><LoyaltyPage /></RequirePerm>} />
            <Route path="/settings/roles" element={<RequirePerm perm="roles.view"><RolesPage /></RequirePerm>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}