import type { SidebarNavItems } from '@/core/layouts/types'

const navigation = (): SidebarNavItems => [
  {
    sectionTitle: 'Administration',
    icon: 'lucide:user-plus',
    tooltip: 'Invite a new user',
    subject: 'Home',
    action: 'read',
    items: [
      {
        title: 'Dashboard',
        path: '/home',
        icon: 'lucide:layout-dashboard',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Data Table',
        path: '/data-table',
        icon: 'lucide:table',
        subject: 'Home',
        action: 'read'
      }
    ]
  },
  {
    sectionTitle: 'Components',
    icon: 'lucide:component',
    tooltip: 'HeroUI v3 component showcase',
    subject: 'Home',
    action: 'read',
    items: [
      {
        title: 'Buttons',
        path: '/components/buttons',
        icon: 'lucide:mouse-pointer-click',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Inputs',
        path: '/components/inputs',
        icon: 'lucide:text-cursor-input',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Data Display',
        path: '/components/data-display',
        icon: 'lucide:layout-grid',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Feedback',
        path: '/components/feedback',
        icon: 'lucide:bell-ring',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Navigation',
        path: '/components/navigation',
        icon: 'lucide:compass',
        subject: 'Home',
        action: 'read'
      },
      {
        title: 'Timeline',
        path: '/components/timeline',
        icon: 'lucide:git-commit-horizontal',
        subject: 'Home',
        action: 'read'
      }
    ]
  }
]

export default navigation
