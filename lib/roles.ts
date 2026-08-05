import { AppRole } from "@prisma/client";

export const ROLE_ACCESS: Record<AppRole | string, string[]> = {
  USER: ['user'],
  BUYER: ['user'],
  SELLER: ['user'],
  RENTER: ['user'],
  AGENT: ['agent'],
  SURVEYOR: ['surveyor'],
  GOVERNMENT: ['government'],
  ADMIN: ['admin', 'cases', 'team', 'manager', 'agent', 'government', 'surveyor', 'field-agent'],
  
  // Case Transfer Hierarchy roles
  LEAD_EXECUTIVE: ['cases'],
  TEAM_LEADER: ['cases', 'team'],
  VERIFICATION_EXECUTIVE: ['cases'],
  QUALITY_CHECK: ['cases'],
  AREA_MANAGER: ['cases', 'manager'],
  STATE_HEAD: ['cases', 'manager'],
  
  // Fallback support for any lowercase legacy strings that might leak through
  user: ['user'],
  buyer: ['user'],
  seller: ['user'],
  agent: ['agent'],
  admin: ['admin'],
  team: ['team']
};

export const DEFAULT_DASH_MAP: Record<AppRole | string, string> = {
  USER: "user",
  BUYER: "user",
  SELLER: "user",
  RENTER: "user",
  AGENT: "agent",
  GOVERNMENT: "government",
  ADMIN: "admin",
  SURVEYOR: "surveyor",

  // Case Transfer Hierarchy roles
  LEAD_EXECUTIVE: "cases",
  TEAM_LEADER: "cases",
  VERIFICATION_EXECUTIVE: "cases",
  QUALITY_CHECK: "cases",
  AREA_MANAGER: "cases",
  STATE_HEAD: "cases",
  
  user: "user",
  buyer: "user",
  seller: "user",
  agent: "agent",
  admin: "admin"
};

export const ROLE_PERMISSIONS: Record<AppRole | string, string[]> = {
  USER: ['properties.view', 'properties.save', 'tours.book', 'inquiries.create'],
  BUYER: ['properties.view', 'properties.save', 'tours.book', 'inquiries.create'],
  SELLER: ['properties.view', 'properties.create', 'properties.edit', 'inquiries.view'],
  RENTER: ['properties.view', 'properties.save', 'tours.book'],
  AGENT: ['crm.view', 'crm.leads.edit', 'crm.notes.add', 'crm.followups.manage', 'properties.view'],
  SURVEYOR: ['tasks.view', 'tasks.edit', 'payouts.request'],
  GOVERNMENT: ['requests.view', 'requests.process'],
  ADMIN: ['admin.full_access'],
  
  LEAD_EXECUTIVE: ['cases.view', 'cases.edit'],
  TEAM_LEADER: ['cases.view', 'cases.edit', 'cases.assign'],
  VERIFICATION_EXECUTIVE: ['cases.view', 'cases.verify'],
  QUALITY_CHECK: ['cases.view', 'cases.qc'],
  AREA_MANAGER: ['cases.view', 'cases.approve_area'],
  STATE_HEAD: ['cases.view', 'cases.approve_state'],
};

export function hasPermission(role: AppRole | string, permission: string): boolean {
  if (role === 'ADMIN' || role === 'admin') return true;
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}
