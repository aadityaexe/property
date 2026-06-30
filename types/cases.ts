export interface CaseItem {
  id: string
  title: string
  description?: string
  caseType: string
  priority: string
  status: string
  currentRole: string
  isPublished: boolean
  isEscalated: boolean
  workflowStage: number
  createdAt: string
  updatedAt: string
  creator?: { id: string; firstName?: string; lastName?: string; email: string; role: string }
  assignee?: { id: string; firstName?: string; lastName?: string; email: string; role: string }
  currentAssignee?: string
  _count?: { transfers: number; activityLogs: number }
}

export interface TimelineEntry {
  id: string
  transferType: string
  fromRole?: string
  toRole?: string
  remarks?: string
  createdAt: string
  fromUser?: { firstName?: string; lastName?: string; email: string }
  toUser?: { firstName?: string; lastName?: string; email: string }
}
