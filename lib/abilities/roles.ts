import { AbilityBuilder, createMongoAbility } from '@casl/ability'
import type { AppAbility, UserRole, Actions, Subjects } from './types'

/**
 * Define CASL abilities for each role
 *
 * @param role - The user's role
 * @returns CASL Ability instance with permissions for that role
 */
export function defineAbilitiesFor(role: UserRole): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility)

  switch (role) {
    case 'admin':
      // Admin has full access to everything
      can('manage', 'all')
      break

    case 'manager':
      // Read everything; manage Users, Tickets, Reports (but not Settings)
      can('read', 'all')
      can('manage', 'Users')
      can('manage', 'Tickets')
      can('manage', 'Reports')
      break

    case 'agent':
      // Read Home/Dashboard/Reports/Tickets; manage Tickets
      can('read', 'Home')
      can('read', 'Dashboard')
      can('read', 'Reports')
      can('read', 'Tickets')
      can('manage', 'Tickets')
      break

    case 'viewer':
      // Read-only access to the core areas
      can('read', 'Home')
      can('read', 'Dashboard')
      can('read', 'Reports')
      break

    default:
      // Unknown roles get no permissions
      break
  }

  return build()
}

/**
 * Quick check if a role can access a subject with given action
 *
 * @param role - User's role
 * @param action - The action to check
 * @param subject - The subject to check against
 * @returns true if the role has permission
 */
export function canAccess(role: UserRole, action: Actions, subject: Subjects): boolean {
  const ability = defineAbilitiesFor(role)
  return ability.can(action, subject)
}
