import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth, RequirePerm } from './auth/Guards'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import LoyaltyPage from './pages/LoyaltyPage'
import RolesPage from './pages/RolesPage'
import CustomersPage from './pages/CustomersPage'
import CustomerFormPage from './pages/CustomerFormPage'
import CustomerGroupsPage from './pages/CustomerGroupsPage'
import DashboardPage from './pages/DashboardPage'
import Festive from './components/Festive'
import SettingsPage from './pages/SettingsPage'
import SalesPage from './pages/SalesPage'
import GeneralSettingsPage from './pages/GeneralSettingsPage'
import LoyaltySettingsPage from './pages/LoyaltySettingsPage'
import ReportsPage from './pages/ReportsPage'
import UsersPage from './pages/UsersPage'
import RoleManagementPage from './pages/RoleManagementPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
      <Festive />
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<RequireAuth><Layout /></RequireAuth>}>
            <Route path="/" element={<RequirePerm perm="dashboard.view"><DashboardPage /></RequirePerm>} />
            <Route path="/loyalty" element={<RequirePerm perm="loyalty.view"><LoyaltyPage /></RequirePerm>} />

            <Route path="/customers" element={<RequirePerm perm="customers.view"><CustomersPage /></RequirePerm>} />
            <Route path="/customers/new" element={<RequirePerm perm="customers.create"><CustomerFormPage /></RequirePerm>} />
            <Route path="/customers/:id/edit" element={<RequirePerm perm="customers.edit"><CustomerFormPage /></RequirePerm>} />
            <Route path="/customer-groups" element={<RequirePerm perm="customer_groups.view"><CustomerGroupsPage /></RequirePerm>} /> 
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings/roles" element={<RequirePerm perm="roles.view"><RolesPage /></RequirePerm>} />
            <Route path="/settings/company" element={<SettingsPage />} />
            <Route path="/settings/general" element={<GeneralSettingsPage />} />
            <Route path="/loyalty/settings" element={<LoyaltySettingsPage />} />
            <Route path="/settings/users" element={<UsersPage />} />
            <Route path="/settings/roles" element={<RoleManagementPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}