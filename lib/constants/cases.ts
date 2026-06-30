export const STATUS_COLORS: Record<string, string> = {
  CREATED: "bg-blue-500/10 text-blue-600 border-blue-200",
  ASSIGNED: "bg-indigo-500/10 text-indigo-600 border-indigo-200",
  UNDER_VERIFICATION: "bg-amber-500/10 text-amber-600 border-amber-200",
  SURVEY_PENDING: "bg-orange-500/10 text-orange-600 border-orange-200",
  SURVEY_COMPLETED: "bg-teal-500/10 text-teal-600 border-teal-200",
  QC_PENDING: "bg-purple-500/10 text-purple-600 border-purple-200",
  QC_APPROVED: "bg-emerald-500/10 text-emerald-600 border-emerald-200",
  AM_REVIEW: "bg-cyan-500/10 text-cyan-600 border-cyan-200",
  STATE_APPROVAL: "bg-sky-500/10 text-sky-600 border-sky-200",
  ADMIN_REVIEW: "bg-rose-500/10 text-rose-600 border-rose-200",
  PUBLISHED: "bg-green-500/10 text-green-600 border-green-200",
  CLOSED: "bg-gray-500/10 text-gray-600 border-gray-200",
  RETURNED: "bg-red-500/10 text-red-600 border-red-200",
  REJECTED: "bg-red-700/10 text-red-700 border-red-300",
}

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
}

export const ROLE_LABELS: Record<string, string> = {
  CUSTOMER: "Customer",
  LEAD_EXECUTIVE: "Lead Executive",
  TEAM_LEADER: "Team Leader",
  VERIFICATION_EXECUTIVE: "Verification Exec",
  SURVEYOR: "Surveyor",
  QUALITY_CHECK: "Quality Check",
  AREA_MANAGER: "Area Manager",
  STATE_HEAD: "State Head",
  ADMIN: "Admin",
}

export const CASE_TYPE_LABELS: Record<string, string> = {
  PROPERTY_VERIFICATION: "Property Verification",
  GOVERNMENT_SERVICES: "Government Services",
  LEGAL_DISPUTE: "Legal Dispute",
}

export const TRANSFER_RULES: Record<string, string[]> = {
  LEAD_EXECUTIVE: ['TEAM_LEADER'],
  TEAM_LEADER: ['VERIFICATION_EXECUTIVE', 'LEAD_EXECUTIVE'],
  VERIFICATION_EXECUTIVE: ['SURVEYOR', 'TEAM_LEADER'],
  SURVEYOR: ['QUALITY_CHECK', 'VERIFICATION_EXECUTIVE'],
  QUALITY_CHECK: ['AREA_MANAGER', 'SURVEYOR'],
  AREA_MANAGER: ['STATE_HEAD', 'QUALITY_CHECK'],
  STATE_HEAD: ['ADMIN', 'AREA_MANAGER'],
  ADMIN: ['CUSTOMER', 'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE', 'SURVEYOR', 'QUALITY_CHECK', 'AREA_MANAGER', 'STATE_HEAD', 'ADMIN']
}
