import db from '../db';
import { AppRole, CaseStatus, TransferType, CaseType } from '@prisma/client';
import { PropertyWorkflowService } from './property-workflow.service';
import { notifyUser } from '@/lib/notifications/dispatch';

// ═══════════════════════════════════════════════════════════════════════════════
// Transfer Matrix — exact match to the diagram's "WHO CAN TRANSFER TO WHOM?"
// ═══════════════════════════════════════════════════════════════════════════════

const TRANSFER_RULES: Record<string, string[]> = {
  LEAD_EXECUTIVE: ['TEAM_LEADER'],
  TEAM_LEADER: ['VERIFICATION_EXECUTIVE', 'LEAD_EXECUTIVE'],
  VERIFICATION_EXECUTIVE: ['SURVEYOR', 'TEAM_LEADER'],
  SURVEYOR: ['QUALITY_CHECK', 'VERIFICATION_EXECUTIVE'],
  QUALITY_CHECK: ['AREA_MANAGER', 'SURVEYOR'],
  AREA_MANAGER: ['STATE_HEAD', 'QUALITY_CHECK'],
  STATE_HEAD: ['ADMIN', 'AREA_MANAGER'],
  // Admin can transfer to any level (return) or close
};

// Emergency Escalation Path: Lead Exec → TL → AM → State Head → Admin
const ESCALATION_PATH: Record<string, string> = {
  LEAD_EXECUTIVE: 'TEAM_LEADER',
  TEAM_LEADER: 'AREA_MANAGER',
  AREA_MANAGER: 'STATE_HEAD',
  STATE_HEAD: 'ADMIN',
};

// Case-type-specific flow definitions
const CASE_TYPE_FLOWS: Record<string, string[]> = {
  PROPERTY_VERIFICATION: [
    'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE',
    'SURVEYOR', 'QUALITY_CHECK', 'AREA_MANAGER', 'STATE_HEAD', 'ADMIN'
  ],
  GOVERNMENT_SERVICES: [
    'LEAD_EXECUTIVE', 'VERIFICATION_EXECUTIVE',
    'AREA_MANAGER', 'STATE_HEAD', 'ADMIN'
  ],
  LEGAL_DISPUTE: [
    'LEAD_EXECUTIVE', 'VERIFICATION_EXECUTIVE',
    'TEAM_LEADER', 'STATE_HEAD', 'ADMIN'
  ],
};

// Role display names
const ROLE_DISPLAY: Record<string, string> = {
  CUSTOMER: 'Customer',
  LEAD_EXECUTIVE: 'Lead Executive',
  TEAM_LEADER: 'Team Leader (TL)',
  VERIFICATION_EXECUTIVE: 'Verification Executive',
  SURVEYOR: 'Surveyor',
  QUALITY_CHECK: 'Quality Check Team',
  AREA_MANAGER: 'Area Manager (AM)',
  STATE_HEAD: 'State Head',
  ADMIN: 'Admin',
};

// ═══════════════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Normalize a role string from the User model to the case hierarchy enum.
 * The User model stores roles as lowercase (e.g. "admin", "surveyor")
 * while the Case hierarchy uses uppercase enums (e.g. "ADMIN", "SURVEYOR").
 */
function normalizeRole(role: string): string {
  return role.toUpperCase().replace(/-/g, '_');
}

/**
 * Check if a role is an admin role (handles both "admin" and "ADMIN").
 */
function isAdminRole(role: string): boolean {
  return normalizeRole(role) === 'ADMIN';
}

/**
 * Map role to the appropriate case status when a case moves to that role.
 */
function getStatusForRole(role: string): CaseStatus {
  const normalized = normalizeRole(role);
  switch (normalized) {
    case 'LEAD_EXECUTIVE': return 'CREATED';
    case 'TEAM_LEADER': return 'ASSIGNED';
    case 'VERIFICATION_EXECUTIVE': return 'UNDER_VERIFICATION';
    case 'SURVEYOR': return 'SURVEY_PENDING';
    case 'QUALITY_CHECK': return 'QC_PENDING';
    case 'AREA_MANAGER': return 'AM_REVIEW';
    case 'STATE_HEAD': return 'STATE_APPROVAL';
    case 'ADMIN': return 'ADMIN_REVIEW';
    default: return 'CREATED';
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Service
// ═══════════════════════════════════════════════════════════════════════════════

export class CaseTransferService {

  /**
   * Validate if a forward transfer is allowed based on the hierarchy matrix
   * and optional per-case-type flow rules (I20).
   */
  static validateTransfer(fromRole: string, toRole: string, caseType?: string): boolean {
    const from = normalizeRole(fromRole);
    const to = normalizeRole(toRole);
    if (from === 'ADMIN') return true; // Admin can transfer to anyone

    if (caseType && CASE_TYPE_FLOWS[caseType]) {
      const flow = CASE_TYPE_FLOWS[caseType];
      const fromIdx = flow.indexOf(from);
      const toIdx = flow.indexOf(to);
      if (fromIdx === -1 || toIdx === -1) return false;
      return toIdx === fromIdx + 1 || toIdx === fromIdx - 1;
    }

    const allowed = TRANSFER_RULES[from];
    return allowed?.includes(to) || false;
  }

  /**
   * Atomically claim an unassigned intake case matching the caller's role (I20).
   */
  static async claimCase(caseId: string, userId: string, userRole: string) {
    const normalizedRole = normalizeRole(userRole);
    return db.$transaction(async (tx) => {
      const claimed = await tx.case.updateMany({
        where: {
          id: caseId,
          currentRole: normalizedRole as AppRole,
          OR: [{ currentAssignee: { isSet: false } }, { currentAssignee: null }],
        },
        data: {
          currentAssignee: userId,
          status: normalizedRole === 'LEAD_EXECUTIVE' ? 'ASSIGNED' : undefined,
        },
      });
      if (claimed.count !== 1) {
        throw new Error('Case is already assigned or not available for your role');
      }
      const updated = await tx.case.findUnique({ where: { id: caseId } });
      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId,
          action: 'CLAIMED',
          newValue: JSON.stringify({ assignee: userId, role: normalizedRole }),
        },
      });
      return updated;
    });
  }

  /**
   * Get the list of roles the given role can transfer to.
   */
  static getAllowedTargetRoles(fromRole: string): string[] {
    const from = normalizeRole(fromRole);
    if (from === 'ADMIN') return Object.keys(ROLE_DISPLAY);
    return TRANSFER_RULES[from] || [];
  }

  /**
   * Get role display name.
   */
  static getRoleDisplay(role: string): string {
    return ROLE_DISPLAY[normalizeRole(role)] || role;
  }

  /**
   * Transfer a case to the next stage in the hierarchy.
   * Enforces:
   * - Assignee ownership (only the current assignee or admin can transfer)
   * - Transfer matrix validation
   * - Transaction safety
   */
  static async transferCase(caseId: string, toUserId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      const toUser = await tx.user.findUnique({ where: { id: toUserId } });
      if (!fromUser || !toUser) throw new Error('User not found');

      const fromRole = normalizeRole(fromUser.role);
      const toRole = normalizeRole(toUser.role);

      // Ownership check: only the current assignee or admin can transfer
      if (!isAdminRole(fromUser.role) && caseItem.currentAssignee !== fromUserId) {
        throw new Error('Only the current assignee can transfer this case');
      }

      // Transfer matrix & case-type flow validation (I20)
      if (!this.validateTransfer(fromRole, toRole, caseItem.caseType)) {
        throw new Error(
          `Transfer not allowed: ${this.getRoleDisplay(fromRole)} cannot transfer to ${this.getRoleDisplay(toRole)}`
        );
      }

      const newStatus = getStatusForRole(toRole);

      // 1. Update Case
      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          currentAssignee: toUserId,
          currentRole: toRole as AppRole,
          status: newStatus,
          workflowStage: caseItem.workflowStage + 1
        }
      });

      // 2. Create Transfer Record
      await tx.caseTransfer.create({
        data: {
          caseId,
          fromUserId,
          toUserId,
          fromRole: fromRole,
          toRole: toRole,
          remarks,
          transferType: 'TRANSFER'
        }
      });

      // 3. Create Audit Log
      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'TRANSFERRED',
          oldValue: JSON.stringify({
            assignee: caseItem.currentAssignee,
            role: caseItem.currentRole,
            status: caseItem.status
          }),
          newValue: JSON.stringify({
            assignee: toUserId,
            role: toRole,
            status: newStatus
          }),
          metadata: JSON.stringify({ remarks })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(toUserId, 'CASE_TRANSFERRED', {
        caseTitle: caseItem.title || 'Case Details',
        remarks: remarks || '',
      }).catch(() => {});
      
      return updatedCase;
    });
  }

  /**
   * Return a case to a previous stage (for corrections).
   * Each role can return to the roles listed in TRANSFER_RULES (backwards entries).
   * Admin can return to any level.
   */
  static async returnCase(caseId: string, toUserId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      const toUser = await tx.user.findUnique({ where: { id: toUserId } });
      if (!fromUser || !toUser) throw new Error('User not found');

      const fromRole = normalizeRole(fromUser.role);
      const toRole = normalizeRole(toUser.role);

      // Ownership check
      if (!isAdminRole(fromUser.role) && caseItem.currentAssignee !== fromUserId) {
        throw new Error('Only the current assignee can return this case');
      }

      // Admin can return to any level; others must follow the matrix
      if (!isAdminRole(fromRole) && !this.validateTransfer(fromRole, toRole)) {
        throw new Error(
          `Return not allowed: ${this.getRoleDisplay(fromRole)} cannot return to ${this.getRoleDisplay(toRole)}`
        );
      }

      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          currentAssignee: toUserId,
          currentRole: toRole as AppRole,
          status: 'RETURNED'
        }
      });

      await tx.caseTransfer.create({
        data: {
          caseId,
          fromUserId,
          toUserId,
          fromRole,
          toRole,
          remarks,
          transferType: 'RETURN'
        }
      });

      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'RETURNED',
          oldValue: JSON.stringify({
            assignee: caseItem.currentAssignee,
            role: caseItem.currentRole,
            status: caseItem.status
          }),
          newValue: JSON.stringify({
            assignee: toUserId,
            role: toRole,
            status: 'RETURNED'
          }),
          metadata: JSON.stringify({ remarks })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(toUserId, 'CASE_RETURNED', {
        caseTitle: caseItem.title || 'Case Details',
        remarks: remarks || '',
      }).catch(() => {});

      return updatedCase;
    });
  }

  /**
   * Emergency escalation — skips normal hierarchy.
   * Path: Lead Exec → TL → AM → State Head → Admin
   */
  static async escalateCase(caseId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      if (!fromUser) throw new Error('User not found');

      const fromRole = normalizeRole(fromUser.role);

      // Ownership check
      if (!isAdminRole(fromUser.role) && caseItem.currentAssignee !== fromUserId) {
        throw new Error('Only the current assignee can escalate this case');
      }

      const escalateTo = ESCALATION_PATH[fromRole];
      if (!escalateTo) {
        throw new Error(`${this.getRoleDisplay(fromRole)} cannot escalate further`);
      }

      // Find a user with the escalation target role
      const targetUser = await tx.user.findFirst({
        where: { role: { in: [escalateTo, escalateTo.toLowerCase()] as any[] } }
      });

      if (!targetUser) {
        throw new Error(`No user found with role ${this.getRoleDisplay(escalateTo)}`);
      }

      const newStatus = getStatusForRole(escalateTo);

      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          currentAssignee: targetUser.id,
          currentRole: escalateTo as AppRole,
          status: newStatus,
          isEscalated: true,
          priority: 'URGENT',
          workflowStage: caseItem.workflowStage + 1
        }
      });

      await tx.caseTransfer.create({
        data: {
          caseId,
          fromUserId,
          toUserId: targetUser.id,
          fromRole,
          toRole: escalateTo,
          remarks: remarks || 'Emergency escalation',
          transferType: 'ESCALATION'
        }
      });

      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'ESCALATED',
          oldValue: JSON.stringify({
            assignee: caseItem.currentAssignee,
            role: caseItem.currentRole,
            status: caseItem.status
          }),
          newValue: JSON.stringify({
            assignee: targetUser.id,
            role: escalateTo,
            status: newStatus,
            isEscalated: true
          }),
          metadata: JSON.stringify({ remarks, escalationPath: 'EMERGENCY' })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(targetUser.id, 'CASE_ESCALATED', {
        caseTitle: caseItem.title || 'Case Details',
        remarks: remarks || '',
      }).catch(() => {});

      return updatedCase;
    });
  }

  /**
   * Final approval (Admin only).
   */
  static async approveCase(caseId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      if (!fromUser || !isAdminRole(fromUser.role)) {
        throw new Error('Unauthorized: Only admin can approve.');
      }

      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          status: 'QC_APPROVED',
          approvedAt: new Date()
        }
      });

      await tx.caseTransfer.create({
        data: {
          caseId,
          fromUserId,
          fromRole: 'ADMIN',
          remarks,
          transferType: 'APPROVAL'
        }
      });

      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'APPROVED',
          oldValue: JSON.stringify({ status: caseItem.status }),
          newValue: JSON.stringify({ status: 'QC_APPROVED' }),
          metadata: JSON.stringify({ remarks })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(caseItem.createdBy, 'CASE_APPROVED', {
        caseTitle: caseItem.title || 'Case Details',
      }).catch(() => {});

      return updatedCase;
    });
  }

  /**
   * Publish case (Admin only).
   */
  static async publishCase(caseId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      if (!fromUser || !isAdminRole(fromUser.role)) {
        throw new Error('Unauthorized: Only admin can publish.');
      }

      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          status: 'PUBLISHED',
          isPublished: true
        }
      });

      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'PUBLISHED',
          oldValue: JSON.stringify({ status: caseItem.status, isPublished: caseItem.isPublished }),
          newValue: JSON.stringify({ status: 'PUBLISHED', isPublished: true }),
          metadata: JSON.stringify({ remarks })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(caseItem.createdBy, 'CASE_PUBLISHED', {
        caseTitle: caseItem.title || 'Case Details',
      }).catch(() => {});

      return updatedCase;
    });
  }

  /**
   * Close case (Admin only).
   */
  static async closeCase(caseId: string, fromUserId: string, remarks?: string) {
    return db.$transaction(async (tx) => {
      const caseItem = await tx.case.findUnique({ where: { id: caseId } });
      if (!caseItem) throw new Error('Case not found');

      const fromUser = await tx.user.findUnique({ where: { id: fromUserId } });
      if (!fromUser || !isAdminRole(fromUser.role)) {
        throw new Error('Unauthorized: Only admin can close.');
      }

      const updatedCase = await tx.case.update({
        where: { id: caseId },
        data: {
          status: 'CLOSED',
          closedAt: new Date()
        }
      });

      await tx.caseTransfer.create({
        data: {
          caseId,
          fromUserId,
          fromRole: 'ADMIN',
          remarks,
          transferType: 'CLOSE'
        }
      });

      await tx.caseActivityLog.create({
        data: {
          caseId,
          userId: fromUserId,
          action: 'CLOSED',
          oldValue: JSON.stringify({ status: caseItem.status }),
          newValue: JSON.stringify({ status: 'CLOSED' }),
          metadata: JSON.stringify({ remarks })
        }
      });

      if (updatedCase.propertyId) {
        await PropertyWorkflowService.syncPropertyWithCase(updatedCase.id, tx);
      }

      notifyUser(caseItem.createdBy, 'CASE_CLOSED', {
        caseTitle: caseItem.title || 'Case Details',
      }).catch(() => {});

      return updatedCase;
    });
  }

  /**
   * Get case timeline with full transfer history.
   */
  static async getTimeline(caseId: string) {
    return db.caseTransfer.findMany({
      where: { caseId },
      orderBy: { createdAt: 'desc' },
      include: {
        fromUser: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
        toUser: { select: { id: true, firstName: true, lastName: true, email: true, role: true } }
      }
    });
  }

  /**
   * List cases with filters and pagination.
   */
  static async listCases(filters: {
    userId?: string;
    role?: string;
    status?: string;
    caseType?: string;
    assignedToMe?: boolean;
    createdByMe?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { userId, role, status, caseType, assignedToMe, createdByMe, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Role-based filtering
    if (userId && role) {
      const normalizedRole = normalizeRole(role);
      if (normalizedRole === 'ADMIN') {
        // Admin sees all cases
      } else if (assignedToMe) {
        where.currentAssignee = userId;
      } else if (createdByMe) {
        where.createdBy = userId;
      } else {
        // Default: show cases assigned to user, created by user, or unassigned intake cases for their role
        const intakeRoles = Object.keys(ROLE_DISPLAY).filter((r) => r !== 'CUSTOMER' && r !== 'ADMIN');
        where.OR = [
          { currentAssignee: userId },
          { createdBy: userId },
          ...(intakeRoles.includes(normalizedRole)
            ? [{
                currentRole: normalizedRole as AppRole,
                OR: [{ currentAssignee: { isSet: false } }, { currentAssignee: null }],
              }]
            : []),
        ];
      }
    }

    if (status) where.status = status;
    if (caseType) where.caseType = caseType;

    const [cases, total] = await Promise.all([
      db.case.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          creator: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
          assignee: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
          _count: { select: { transfers: true, activityLogs: true } }
        }
      }),
      db.case.count({ where })
    ]);

    return {
      cases,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
