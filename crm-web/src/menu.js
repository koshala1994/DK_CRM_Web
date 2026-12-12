import { LayoutDashboard, Users, ShoppingCart, Zap, Gift, BarChart3, Settings } from 'lucide-react'

export const MENU = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/', perm: 'dashboard.view' },
  {
    label: 'Customers', icon: Users, perm: 'customers.view',
    children: [
      { label: 'All Customers', path: '/customers', perm: 'customers.view' },
      { label: 'Loyalty Customers', path: '/loyalty', perm: 'loyalty.view' },
      { label: 'Add Customer', path: '/customers/new', perm: 'customers.create' },
      { label: 'Customer Groups', path: '/customer-groups', perm: 'customer_groups.view' },
    ],
  },
  { label: 'Sales', icon: ShoppingCart, path: '/sales', perm: 'sales.view' },
  { label: 'Leads', icon: Zap, path: '/leads', perm: 'leads.view' },
  {
    label: 'Loyalty', icon: Gift, perm: 'loyalty.view',
    children: [
      { label: 'Point Management', path: '/loyalty/points', perm: 'loyalty.points.add' },
      { label: 'Loyalty Settings', path: '/loyalty/settings', perm: 'loyalty.settings' },
    ],
  },
  { label: 'Reports', icon: BarChart3, path: '/reports', perm: 'reports.view' },
  {
    label: 'Settings', icon: Settings, perm: 'users.view',
    children: [
      { label: 'General', path: '/settings/general', perm: 'dashboard.view' },
      { label: 'Company Details', path: '/settings/company', perm: 'settings.manage' },
      { label: 'Users', path: '/settings/users', perm: 'users.view' },
      { label: 'Roles & Permissions', path: '/settings/roles', perm: 'roles.view' },
    ],
  },
]