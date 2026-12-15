import type { RoutePermission } from './types'

/**
 * Route → permission map, enforced by proxy.ts before any page renders.
 * Pattern types: exact '/patients', dynamic '/patients/[id]', wildcard '/settings/*'.
 */
export const routePermissions: RoutePermission[] = [
  { pattern: '/dashboard', action: 'read', subject: 'Dashboard' },
  { pattern: '/patients', action: 'read', subject: 'Patients' },
  { pattern: '/patients/[id]', action: 'read', subject: 'Patients' },
  { pattern: '/appointments', action: 'read', subject: 'Appointments' },
  { pattern: '/payments', action: 'read', subject: 'Payments' },
  { pattern: '/expenses', action: 'read', subject: 'Finance' },
  { pattern: '/analytics', action: 'read', subject: 'Analytics' },
  { pattern: '/settings', action: 'manage', subject: 'Settings' },
  { pattern: '/settings/*', action: 'manage', subject: 'Settings' }
]

/** Public routes that don't require authentication. */
export const publicRoutes: string[] = ['/login', '/unauthorized']

/** Routes that only require a signed-in user (any role). */
export const authenticatedOnlyRoutes: string[] = ['/', '/account']
