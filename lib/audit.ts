import db from '@/lib/db';

/**
 * Audit Logging Utility
 *
 * Records all significant CRM / admin actions for accountability and traceability.
 */

export type AuditAction =
  | 'lead.created'
  | 'lead.status_changed'
  | 'lead.assigned'
  | 'lead.reassigned'
  | 'lead.deleted'
  | 'lead.merged'
  | 'lead.qualified'
  | 'lead.connected'
  | 'note.added'
  | 'followup.created'
  | 'followup.completed'
  | 'property.approved'
  | 'property.rejected'
  | 'property.archived'
  | 'property.deleted'
  | 'property.document_uploaded'
  | 'property.note_added'
  | 'property.visit_scheduled'
  | 'user.role_changed'
  | 'user.status_changed'
  | 'user.permissions_updated'
  | 'user.created'
  | 'user.deleted'
  | 'crm.contact_created'
  | 'crm.deal_created'
  | 'crm.deal_stage_changed'
  | 'govt_request.created'
  | 'govt_request.updated'
  | 'govt_request.worked'
  | 'admin.export';

export type EntityType =
  | 'inquiry'
  | 'property'
  | 'user'
  | 'crmContact'
  | 'crmDeal'
  | 'crmNote'
  | 'leadAssignment'
  | 'followUp'
  | 'govtRequest'
  | 'system';

interface LogParams {
  userId?: string | null;
  action: AuditAction;
  entityType: EntityType;
  entityId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}

/**
 * Create an audit log entry. Fire-and-forget — errors are logged but don't
 * propagate to the caller.
 */
export async function logAction(params: LogParams): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: params.userId ?? undefined,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? undefined,
        details: params.details ? JSON.stringify(params.details) : undefined,
        ipAddress: params.ipAddress ?? undefined,
      },
    });
  } catch (error) {
    console.error('[AuditLog] Failed to write audit log:', error);
  }
}

/**
 * Convenience wrapper for logging lead-related actions.
 */
export async function logLeadAction(
  userId: string,
  action: AuditAction,
  inquiryId: string,
  details?: Record<string, unknown>
) {
  return logAction({ userId, action, entityType: 'inquiry', entityId: inquiryId, details });
}

/**
 * Convenience wrapper for logging property-related actions.
 */
export async function logPropertyAction(
  userId: string,
  action: AuditAction,
  propertyId: string,
  details?: Record<string, unknown>
) {
  return logAction({ userId, action, entityType: 'property', entityId: propertyId, details });
}

/**
 * Convenience wrapper for logging user-related actions.
 */
export async function logUserAction(
  userId: string,
  action: AuditAction,
  targetUserId: string,
  details?: Record<string, unknown>
) {
  return logAction({ userId, action, entityType: 'user', entityId: targetUserId, details });
}
