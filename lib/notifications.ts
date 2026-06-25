import db from '@/lib/db';

/**
 * In-app Notification Helper
 *
 * Creates notifications in the Notification table so they appear in the
 * dashboard header bell icon and notification panel.
 */

export async function createNotification(
  userId: string,
  title: string,
  message: string
): Promise<void> {
  try {
    await db.notification.create({
      data: { userId, title, message },
    });
  } catch (error) {
    console.error('[Notification] Failed to create notification:', error);
  }
}

/**
 * Notify an agent that a lead has been assigned to them.
 */
export async function notifyLeadAssigned(
  agentId: string,
  leadName: string,
  propertyTitle: string
): Promise<void> {
  await createNotification(
    agentId,
    '🎯 New Lead Assigned',
    `You have been assigned a new lead: ${leadName} for "${propertyTitle}". Please review and follow up.`
  );
}

/**
 * Notify relevant parties of a lead status change.
 */
export async function notifyLeadStatusChange(
  userId: string,
  leadName: string,
  oldStatus: string,
  newStatus: string
): Promise<void> {
  await createNotification(
    userId,
    '📊 Lead Status Updated',
    `Lead "${leadName}" status changed from ${oldStatus} to ${newStatus}.`
  );
}

/**
 * Notify a property owner about their property approval/rejection.
 */
export async function notifyPropertyApproval(
  ownerId: string,
  propertyTitle: string,
  approved: boolean
): Promise<void> {
  await createNotification(
    ownerId,
    approved ? '✅ Property Approved' : '❌ Property Rejected',
    approved
      ? `Your property "${propertyTitle}" has been approved and is now live.`
      : `Your property "${propertyTitle}" has been rejected. Please contact support for details.`
  );
}

/**
 * Notify about a follow-up reminder.
 */
export async function notifyFollowUpDue(
  agentId: string,
  leadName: string,
  followUpType: string
): Promise<void> {
  await createNotification(
    agentId,
    '⏰ Follow-up Reminder',
    `You have a scheduled ${followUpType} follow-up with "${leadName}". Don't miss it!`
  );
}

/**
 * Notify a lead has been reassigned.
 */
export async function notifyLeadReassigned(
  oldAgentId: string,
  newAgentId: string,
  leadName: string,
  propertyTitle: string
): Promise<void> {
  // Notify old agent
  await createNotification(
    oldAgentId,
    '🔄 Lead Reassigned',
    `Lead "${leadName}" for "${propertyTitle}" has been reassigned to another agent.`
  );
  // Notify new agent
  await notifyLeadAssigned(newAgentId, leadName, propertyTitle);
}

/**
 * Notify user about Government Service Request status change.
 */
export async function notifyGovtServiceStatusChange(
  userId: string,
  serviceType: string,
  newStatus: string
): Promise<void> {
  const emoji = newStatus === 'approved' || newStatus === 'completed' ? '✅' : newStatus === 'rejected' ? '❌' : '🔄';
  await createNotification(
    userId,
    `${emoji} Government Service Update`,
    `Your request for "${serviceType}" is now marked as ${newStatus}.`
  );
}
