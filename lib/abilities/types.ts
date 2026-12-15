import type { MongoAbility } from '@casl/ability'

/**
 * Subject types for authorization — the areas of the clinic app.
 */
export type Subjects =
  | 'Dashboard'
  | 'Patients'
  | 'Appointments'
  | 'Payments'
  | 'Finance' // income totals, expenses, money analytics
  | 'Analytics'
  | 'Settings'
  | 'Users'
  | 'all'

/**
 * Action types for CASL permissions
 * - read: View resources
 * - create: Create new resources
 * - update: Modify existing resources
 * - delete: Remove resources
 * - manage: Full access (all actions)
 */
export type Actions = 'read' | 'create' | 'update' | 'delete' | 'manage'

export type AppAbility = MongoAbility<[Actions, Subjects]>

/**
 * Supported user roles
 * - admin: the dentist / owner — everything
 * - staff: assistant / reception — patients, appointments, X-rays, recording payments
 */
export type UserRole = 'admin' | 'staff'

export interface AuthUser {
  id: string
  role: UserRole
}

export interface RoutePermission {
  /** Route pattern (exact, [param], or wildcard /*) */
  pattern: string
  /** Required action to access the route */
  action: Actions
  /** Required subject for the route */
  subject: Subjects
  /** Optional description for documentation */
  description?: string
}

export interface MatchedRoute {
  permission: RoutePermission
  params: Record<string, string>
}
