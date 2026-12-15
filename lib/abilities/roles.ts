import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import type { AppAbility, UserRole, Actions, Subjects } from './types'

/**
 * Define CASL abilities for each role. Keep in step with the `roles` passed to route() in app/api.
 */
export function defineAbilitiesFor(role: UserRole): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  switch (role) {
    case 'admin':
      can('manage', 'all')
      break

    case 'staff':
      can('read', 'Dashboard')
      can('manage', 'Patients')
      can('manage', 'Appointments')
      can('read', 'Payments')
      can('create', 'Payments')
      break

    default:
      break
  }

  return build()
}

export function canAccess(role: UserRole, action: Actions, subject: Subjects): boolean {
  return defineAbilitiesFor(role).can(action, subject)
}
