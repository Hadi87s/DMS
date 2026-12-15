import type { TFunction } from 'i18next'
import type { SidebarNavItems } from '@/core/layouts/types'

// Sidebar navigation. Built on the server with the request's language (app/(app)/layout.tsx), and
// filtered per role by CASL (action/subject) — keep in step with lib/abilities/routeMap.ts.
const navigation = (t: TFunction): SidebarNavItems => [
  {
    sectionTitle: t('nav.sections.clinic'),
    items: [
      { title: t('nav.dashboard'), path: '/dashboard', icon: 'lucide:layout-dashboard', action: 'read', subject: 'Dashboard' },
      { title: t('nav.appointments'), path: '/appointments', icon: 'lucide:calendar-days', action: 'read', subject: 'Appointments' },
      { title: t('nav.patients'), path: '/patients', icon: 'lucide:users-round', action: 'read', subject: 'Patients' }
    ]
  },
  {
    sectionTitle: t('nav.sections.money'),
    action: 'read',
    subject: 'Payments',
    items: [
      { title: t('nav.payments'), path: '/payments', icon: 'lucide:banknote-arrow-down', action: 'read', subject: 'Payments' },
      { title: t('nav.expenses'), path: '/expenses', icon: 'lucide:receipt-text', action: 'read', subject: 'Finance' }
    ]
  },
  {
    sectionTitle: t('nav.sections.insights'),
    action: 'read',
    subject: 'Analytics',
    items: [{ title: t('nav.analytics'), path: '/analytics', icon: 'lucide:chart-no-axes-combined', action: 'read', subject: 'Analytics' }]
  },
  {
    sectionTitle: t('nav.sections.admin'),
    action: 'manage',
    subject: 'Settings',
    items: [{ title: t('nav.settings'), path: '/settings', icon: 'lucide:settings', action: 'manage', subject: 'Settings' }]
  }
]

export default navigation
