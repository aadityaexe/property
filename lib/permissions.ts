/**
 * Central RBAC Permission System
 *
 * Permission format: "domain.action"
 * Domains: crm, leads, property, users, reports, system
 */

// ── Permission Constants ─────────────────────────────────────────────────────

export const PERMISSIONS = {

  // Leads
  LEADS_VIEW_ALL:       'leads.view_all',
  LEADS_VIEW_ASSIGNED:  'leads.view_assigned',
  LEADS_VIEW_CONTACTS:  'leads.view_contacts',    // phone, email
  LEADS_EDIT:           'leads.edit',
  LEADS_DELETE:         'leads.delete',
  LEADS_ASSIGN:         'leads.assign',
  LEADS_MERGE:          'leads.merge',

  // Lead Status
  LEADS_STATUS_UPDATE:  'leads.status_update',
  LEADS_QUALIFY:        'leads.qualify',
  LEADS_CONNECT:        'leads.connect',

  // Notes & Follow-ups
  NOTES_VIEW:           'notes.view',
  NOTES_ADD:            'notes.add',
  NOTES_EDIT:           'notes.edit',
  FOLLOWUPS_VIEW:       'followups.view',
  FOLLOWUPS_MANAGE:     'followups.manage',

  // Properties
  PROPERTY_VIEW_ALL:    'property.view_all',
  PROPERTY_APPROVE:     'property.approve',
  PROPERTY_EDIT_ANY:    'property.edit_any',
  PROPERTY_DELETE_ANY:  'property.delete_any',

  // Users
  USERS_VIEW:           'users.view',
  USERS_MANAGE:         'users.manage',
  USERS_PERMISSIONS:    'users.permissions',

  // Reports
  REPORTS_LEADS:        'reports.leads',
  REPORTS_REVENUE:      'reports.revenue',
  REPORTS_AGENTS:       'reports.agents',
  REPORTS_CONVERSION:   'reports.conversion',

  // System
  AUDIT_VIEW:           'audit.view',
  SYSTEM_SETTINGS:      'system.settings',
  NOTIFICATIONS_SEND:   'notifications.send',
} as const;

export type PermissionKey = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// ── Role Hierarchy ───────────────────────────────────────────────────────────

export const ROLE_HIERARCHY: Record<string, number> = {
  admin: 100,
  team: 50,
  agent: 30,
  surveyor: 20,
  government: 15,
  'govt-partner': 15,
  user: 10,
  buyer: 10,
  seller: 10,
  renter: 10,
};

// ── Default Permissions per Role ─────────────────────────────────────────────

const ADMIN_PERMISSIONS: PermissionKey[] = Object.values(PERMISSIONS);

const TEAM_DEFAULT_PERMISSIONS: PermissionKey[] = [
  PERMISSIONS.LEADS_VIEW_ALL,
  PERMISSIONS.LEADS_VIEW_CONTACTS,
  PERMISSIONS.LEADS_EDIT,
  PERMISSIONS.LEADS_STATUS_UPDATE,
  PERMISSIONS.LEADS_QUALIFY,
  PERMISSIONS.LEADS_CONNECT,
  PERMISSIONS.NOTES_VIEW,
  PERMISSIONS.NOTES_ADD,
  PERMISSIONS.NOTES_EDIT,
  PERMISSIONS.FOLLOWUPS_VIEW,
  PERMISSIONS.FOLLOWUPS_MANAGE,
  PERMISSIONS.PROPERTY_VIEW_ALL,
  PERMISSIONS.REPORTS_LEADS,
];

const AGENT_PERMISSIONS: PermissionKey[] = [
  PERMISSIONS.LEADS_VIEW_ASSIGNED,
  PERMISSIONS.LEADS_VIEW_CONTACTS,
  PERMISSIONS.LEADS_STATUS_UPDATE,
  PERMISSIONS.NOTES_VIEW,
  PERMISSIONS.NOTES_ADD,
  PERMISSIONS.FOLLOWUPS_VIEW,
  PERMISSIONS.FOLLOWUPS_MANAGE,
];

const USER_PERMISSIONS: PermissionKey[] = [
  // Users can only manage their own properties — no CRM, no lead details
];

export function getDefaultPermissions(role: string): PermissionKey[] {
  const normalizedRole = (role || '').toUpperCase();
  switch (normalizedRole) {
    case 'ADMIN': return ADMIN_PERMISSIONS;
    case 'TEAM':
    case 'TEAM_LEADER':
    case 'LEAD_EXECUTIVE':
    case 'AREA_MANAGER':
    case 'STATE_HEAD':
      return TEAM_DEFAULT_PERMISSIONS;
    case 'AGENT': return AGENT_PERMISSIONS;
    default: return USER_PERMISSIONS;
  }
}

// ── Permission Checking ──────────────────────────────────────────────────────

/**
 * Check if a user has the required permission.
 * Admin always has all permissions.
 * When customPermissions is null/undefined, falls back to role defaults.
 * When customPermissions is an explicit array (including empty []), it is authoritative.
 */
export function hasPermission(
  userRole: string,
  customPermissions: string[] | null | undefined,
  requiredPermission: PermissionKey
): boolean {
  const normalizedRole = (userRole || '').toUpperCase();
  // Admin always has all permissions
  if (normalizedRole === 'ADMIN') return true;

  // Explicit custom permissions array (including empty [] = deny all) overrides defaults
  if (Array.isArray(customPermissions)) {
    return customPermissions.includes(requiredPermission);
  }

  // Fall back to default role permissions only when no custom override exists
  const defaults = getDefaultPermissions(normalizedRole);
  return defaults.includes(requiredPermission);
}

/**
 * Check if a user has ALL of the required permissions.
 */
export function hasAllPermissions(
  userRole: string,
  customPermissions: string[] | null | undefined,
  requiredPermissions: PermissionKey[]
): boolean {
  return requiredPermissions.every(p => hasPermission(userRole, customPermissions, p));
}

/**
 * Check if a user has ANY of the required permissions.
 */
export function hasAnyPermission(
  userRole: string,
  customPermissions: string[] | null | undefined,
  requiredPermissions: PermissionKey[]
): boolean {
  return requiredPermissions.some(p => hasPermission(userRole, customPermissions, p));
}

/**
 * Get all available permission constants for display in admin UI.
 */
export function getAllPermissionsList(): { key: PermissionKey; label: string; domain: string }[] {
  return Object.entries(PERMISSIONS).map(([constName, value]) => {
    const [domain, ...rest] = value.split('.');
    const label = constName
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
    return { key: value, label, domain };
  });
}

