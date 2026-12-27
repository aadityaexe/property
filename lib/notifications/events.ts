/**
 * Notification Event Registry
 *
 * Typed registry of all notification event types in the platform.
 * Each event defines templates for both in-app notification and email.
 */

export type NotificationEventType =
  | 'PROPERTY_VERIFIED'
  | 'PROPERTY_REJECTED'
  | 'TOUR_BOOKED'
  | 'TOUR_STATUS_CHANGED'
  | 'CASE_TRANSFERRED'
  | 'CASE_RETURNED'
  | 'CASE_ESCALATED'
  | 'CASE_APPROVED'
  | 'CASE_CLOSED'
  | 'CASE_PUBLISHED'
  | 'LEAD_ASSIGNED'
  | 'LEAD_REASSIGNED'
  | 'GOVT_REQUEST_STATUS_CHANGED'
  | 'PAYOUT_STATUS_CHANGED'
  | 'DOCUMENT_VERIFIED'
  | 'DOCUMENT_REJECTED'
  | 'SAVED_SEARCH_MATCH'
  | 'TRANSACTION_STATUS_CHANGED';

/** The notification type determines which icon the UI renders (success, error, warning, info). */
type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationTemplate {
  /** In-app notification title (may contain emoji). */
  title: (payload: Record<string, string>) => string;
  /** In-app notification body. */
  body: (payload: Record<string, string>) => string;
  /** Icon type used by the frontend `getNotificationIcon()` switch. */
  type: NotificationType;
  /** Optional deep-link shown in the notification. */
  link?: (payload: Record<string, string>) => string;
  /** Email subject line. Undefined means "do not send email for this event". */
  emailSubject?: (payload: Record<string, string>) => string;
  /** Email HTML body generator. */
  emailHtml?: (payload: Record<string, string>) => string;
}

// ── Reusable email wrapper ─────────────────────────────────────────────────────

function wrapEmail(heading: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bharat Bhoomi — ${heading}</title>
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 0; }
      .container { max-width: 520px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.08); border: 1px solid #e5e7eb; }
      .header { background: #0f172a; padding: 24px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
      .header span { color: #38bdf8; }
      .content { padding: 32px 24px; }
      h2 { margin-top: 0; color: #1e293b; font-size: 20px; }
      p { color: #475569; font-size: 15px; line-height: 1.6; }
      .highlight { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 16px; margin: 20px 0; }
      .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Bharat <span>Bhoomi</span></h1>
      </div>
      <div class="content">
        <h2>${heading}</h2>
        ${bodyHtml}
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Bharat Bhoomi Solutions. All rights reserved.
      </div>
    </div>
  </body>
</html>`;
}

function escHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Event Templates ────────────────────────────────────────────────────────────

export const NOTIFICATION_EVENTS: Record<NotificationEventType, NotificationTemplate> = {

  PROPERTY_VERIFIED: {
    title: (p) => '✅ Property Approved',
    body: (p) => `Your property "${p.propertyTitle}" has been approved and is now live.`,
    type: 'success',
    link: (p) => `/properties/${p.propertyId}`,
    emailSubject: (p) => `Your Property "${p.propertyTitle}" Has Been Approved`,
    emailHtml: (p) => wrapEmail('Property Approved', `
      <p>Great news! Your property listing has been approved by our verification team.</p>
      <div class="highlight">
        <strong>${escHtml(p.propertyTitle)}</strong><br/>
        <span style="color:#64748b;">Your property is now live and visible to potential buyers.</span>
      </div>
      <p>Log in to your dashboard to manage your listing.</p>
    `),
  },

  PROPERTY_REJECTED: {
    title: (p) => '❌ Property Rejected',
    body: (p) => `Your property "${p.propertyTitle}" has been rejected.${p.reason ? ` Reason: ${p.reason}` : ' Please contact support for details.'}`,
    type: 'error',
    link: () => '/dashboard/user',
    emailSubject: (p) => `Your Property "${p.propertyTitle}" Requires Attention`,
    emailHtml: (p) => wrapEmail('Property Listing Update', `
      <p>Unfortunately, your property listing did not pass our verification review.</p>
      <div class="highlight">
        <strong>${escHtml(p.propertyTitle)}</strong><br/>
        ${p.reason ? `<span style="color:#dc2626;"><strong>Reason:</strong> ${escHtml(p.reason)}</span>` : '<span style="color:#64748b;">Please contact support for details.</span>'}
      </div>
      <p>You may update your listing and resubmit for review.</p>
    `),
  },

  TOUR_BOOKED: {
    title: (p) => '🏠 Tour Booking Received',
    body: (p) => `A tour has been booked for "${p.propertyTitle}" on ${p.date} at ${p.time}.`,
    type: 'info',
    link: () => '/dashboard/user?tab=tours',
    emailSubject: (p) => `Tour Booking Confirmation — ${p.propertyTitle}`,
    emailHtml: (p) => wrapEmail('Tour Booking Confirmation', `
      <p>Your tour has been successfully booked.</p>
      <div class="highlight">
        <strong>${escHtml(p.propertyTitle)}</strong><br/>
        <strong>Date:</strong> ${escHtml(p.date)}<br/>
        <strong>Time:</strong> ${escHtml(p.time)}<br/>
        <span style="color:#64748b;">Status: Pending Confirmation</span>
      </div>
      <p>Our team will confirm your tour shortly. You will receive another notification when it's confirmed.</p>
    `),
  },

  TOUR_STATUS_CHANGED: {
    title: (p) => p.status === 'confirmed' ? '✅ Tour Confirmed' : p.status === 'cancelled' ? '❌ Tour Cancelled' : `🔄 Tour ${p.status}`,
    body: (p) => `Your tour booking has been marked as ${p.status}.`,
    type: ((p: Record<string, string>) => p.status === 'confirmed' ? 'success' : p.status === 'cancelled' ? 'error' : 'info') as unknown as NotificationType,
    link: () => '/dashboard/user?tab=tours',
    emailSubject: (p) => `Tour Booking Update — ${p.status.charAt(0).toUpperCase() + p.status.slice(1)}`,
    emailHtml: (p) => wrapEmail('Tour Booking Update', `
      <p>Your tour booking status has been updated.</p>
      <div class="highlight">
        <strong>Status:</strong> ${escHtml(p.status.charAt(0).toUpperCase() + p.status.slice(1))}
      </div>
      <p>Log in to your dashboard for more details.</p>
    `),
  },

  CASE_TRANSFERRED: {
    title: () => '💼 Case Assigned',
    body: (p) => `Case "${p.caseTitle}" has been transferred to you.${p.remarks ? ` Note: ${p.remarks}` : ''}`,
    type: 'info',
    link: (p) => `/dashboard/admin?tab=cases`,
    emailSubject: (p) => `Case Assigned — "${p.caseTitle}"`,
    emailHtml: (p) => wrapEmail('Case Assigned to You', `
      <p>A case has been transferred to you for processing.</p>
      <div class="highlight">
        <strong>${escHtml(p.caseTitle)}</strong>
        ${p.remarks ? `<br/><span style="color:#64748b;">Note: ${escHtml(p.remarks)}</span>` : ''}
      </div>
      <p>Please review it in your dashboard at your earliest convenience.</p>
    `),
  },

  CASE_RETURNED: {
    title: () => '↩️ Case Returned',
    body: (p) => `Case "${p.caseTitle}" has been returned to you for further action.${p.remarks ? ` Note: ${p.remarks}` : ''}`,
    type: 'warning',
    link: () => `/dashboard/admin?tab=cases`,
    emailSubject: (p) => `Case Returned — "${p.caseTitle}"`,
    emailHtml: (p) => wrapEmail('Case Returned', `
      <p>A case has been returned to you for corrections or additional information.</p>
      <div class="highlight">
        <strong>${escHtml(p.caseTitle)}</strong>
        ${p.remarks ? `<br/><span style="color:#d97706;">Reason: ${escHtml(p.remarks)}</span>` : ''}
      </div>
      <p>Please review and take action in your dashboard.</p>
    `),
  },

  CASE_ESCALATED: {
    title: () => '🚨 Case Escalated',
    body: (p) => `An urgent case "${p.caseTitle}" has been escalated to you.`,
    type: 'warning',
    link: () => `/dashboard/admin?tab=cases`,
    emailSubject: (p) => `URGENT: Case Escalated — "${p.caseTitle}"`,
    emailHtml: (p) => wrapEmail('Urgent Case Escalation', `
      <p style="color:#dc2626;"><strong>An urgent case requires your immediate attention.</strong></p>
      <div class="highlight" style="border-color:#fca5a5; background:#fef2f2;">
        <strong>${escHtml(p.caseTitle)}</strong>
        ${p.remarks ? `<br/><span style="color:#64748b;">Note: ${escHtml(p.remarks)}</span>` : ''}
      </div>
      <p>Please review this escalated case in your dashboard immediately.</p>
    `),
  },

  CASE_APPROVED: {
    title: () => '✅ Case Approved',
    body: (p) => `Your case "${p.caseTitle}" has been approved by Admin.`,
    type: 'success',
    link: () => `/dashboard/user`,
    emailSubject: (p) => `Case Approved — "${p.caseTitle}"`,
    emailHtml: (p) => wrapEmail('Case Approved', `
      <p>Your case has been reviewed and approved.</p>
      <div class="highlight">
        <strong>${escHtml(p.caseTitle)}</strong><br/>
        <span style="color:#16a34a;">Status: Approved</span>
      </div>
    `),
  },

  CASE_CLOSED: {
    title: () => '🔒 Case Closed',
    body: (p) => `Your case "${p.caseTitle}" has been closed.`,
    type: 'info',
    link: () => `/dashboard/user`,
    emailSubject: (p) => `Case Closed — "${p.caseTitle}"`,
    emailHtml: (p) => wrapEmail('Case Closed', `
      <p>Your case has been closed.</p>
      <div class="highlight">
        <strong>${escHtml(p.caseTitle)}</strong><br/>
        <span style="color:#64748b;">Status: Closed</span>
      </div>
      <p>If you have any questions, please contact support.</p>
    `),
  },

  CASE_PUBLISHED: {
    title: () => '📢 Case Published',
    body: (p) => `Your case "${p.caseTitle}" has been published.`,
    type: 'success',
    link: () => `/dashboard/user`,
  },

  LEAD_ASSIGNED: {
    title: () => '🎯 New Lead Assigned',
    body: (p) => `You have been assigned a new lead: ${p.leadName} for "${p.propertyTitle}". Please review and follow up.`,
    type: 'info',
    link: () => '/dashboard/agent?tab=leads',
    emailSubject: (p) => `New Lead Assigned — ${p.leadName}`,
    emailHtml: (p) => wrapEmail('New Lead Assigned', `
      <p>A new lead has been assigned to you.</p>
      <div class="highlight">
        <strong>Lead:</strong> ${escHtml(p.leadName)}<br/>
        <strong>Property:</strong> ${escHtml(p.propertyTitle)}
      </div>
      <p>Please review the lead details in your agent dashboard and follow up promptly.</p>
    `),
  },

  LEAD_REASSIGNED: {
    title: (p) => p.isNewAgent === 'true' ? '🎯 New Lead Assigned' : '🔄 Lead Reassigned',
    body: (p) => p.isNewAgent === 'true'
      ? `You have been assigned a lead: ${p.leadName} for "${p.propertyTitle}".`
      : `Lead "${p.leadName}" for "${p.propertyTitle}" has been reassigned to another agent.`,
    type: 'info',
    link: () => '/dashboard/agent?tab=leads',
    emailSubject: (p) => p.isNewAgent === 'true'
      ? `Lead Assigned — ${p.leadName}`
      : `Lead Reassigned — ${p.leadName}`,
    emailHtml: (p) => wrapEmail(
      p.isNewAgent === 'true' ? 'Lead Assigned' : 'Lead Reassigned',
      p.isNewAgent === 'true'
        ? `<p>A lead has been assigned to you.</p>
           <div class="highlight"><strong>Lead:</strong> ${escHtml(p.leadName)}<br/><strong>Property:</strong> ${escHtml(p.propertyTitle)}</div>`
        : `<p>A lead previously assigned to you has been reassigned.</p>
           <div class="highlight"><strong>Lead:</strong> ${escHtml(p.leadName)}<br/><strong>Property:</strong> ${escHtml(p.propertyTitle)}</div>`
    ),
  },

  GOVT_REQUEST_STATUS_CHANGED: {
    title: (p) => {
      const emoji = p.status === 'approved' || p.status === 'completed' ? '✅' : p.status === 'rejected' ? '❌' : '🔄';
      return `${emoji} Government Service Update`;
    },
    body: (p) => `Your request for "${p.serviceType}" is now marked as ${p.status}.`,
    type: 'info',
    link: () => '/dashboard/user?tab=govt-services',
    emailSubject: (p) => `Government Service Update — ${p.serviceType}`,
    emailHtml: (p) => wrapEmail('Government Service Update', `
      <p>Your government service request has been updated.</p>
      <div class="highlight">
        <strong>Service:</strong> ${escHtml(p.serviceType)}<br/>
        <strong>Status:</strong> ${escHtml(p.status.charAt(0).toUpperCase() + p.status.slice(1))}
      </div>
    `),
  },

  PAYOUT_STATUS_CHANGED: {
    title: (p) => {
      const emoji = p.status === 'approved' || p.status === 'paid' ? '✅' : p.status === 'rejected' ? '❌' : '🔄';
      return `${emoji} Payout ${p.status.charAt(0).toUpperCase() + p.status.slice(1)}`;
    },
    body: (p) => `Your payout request of ₹${p.amount} has been marked as ${p.status}.${p.remarks ? ` Note: ${p.remarks}` : ''}`,
    type: 'info',
    link: () => '/dashboard/surveyor?tab=payouts',
    emailSubject: (p) => `Payout Update — ₹${p.amount}`,
    emailHtml: (p) => wrapEmail('Payout Update', `
      <p>Your payout request has been updated.</p>
      <div class="highlight">
        <strong>Amount:</strong> ₹${escHtml(p.amount)}<br/>
        <strong>Status:</strong> ${escHtml(p.status.charAt(0).toUpperCase() + p.status.slice(1))}
        ${p.remarks ? `<br/><span style="color:#64748b;">Note: ${escHtml(p.remarks)}</span>` : ''}
      </div>
    `),
  },

  DOCUMENT_VERIFIED: {
    title: () => '✅ Document Verified',
    body: (p) => `Your document "${p.documentTitle}" has been successfully verified by our team.`,
    type: 'success',
    link: () => '/dashboard/verification',
    emailSubject: (p) => `Document Verified — ${p.documentTitle}`,
    emailHtml: (p) => wrapEmail('Document Verified', `
      <p>Your document has been reviewed and verified.</p>
      <div class="highlight">
        <strong>${escHtml(p.documentTitle)}</strong><br/>
        <span style="color:#16a34a;">Status: Verified</span>
      </div>
    `),
  },

  DOCUMENT_REJECTED: {
    title: () => '❌ Document Rejected',
    body: (p) => `Your document "${p.documentTitle}" was rejected.${p.reason ? ` Reason: ${p.reason}` : ''} Please re-upload a corrected version.`,
    type: 'error',
    link: () => '/dashboard/verification',
    emailSubject: (p) => `Document Requires Attention — ${p.documentTitle}`,
    emailHtml: (p) => wrapEmail('Document Rejected', `
      <p>Unfortunately, your document did not pass verification.</p>
      <div class="highlight">
        <strong>${escHtml(p.documentTitle)}</strong>
        ${p.reason ? `<br/><span style="color:#dc2626;"><strong>Reason:</strong> ${escHtml(p.reason)}</span>` : ''}
      </div>
      <p>Please upload a corrected version and resubmit for review.</p>
    `),
  },

  SAVED_SEARCH_MATCH: {
    title: () => '🔔 New Property Match',
    body: (p) => `A new property matching your saved search has been listed: "${p.propertyTitle}" in ${p.location}.`,
    type: 'info',
    link: (p) => `/properties/${p.propertyId}`,
    emailSubject: (p) => `New Property Match — ${p.propertyTitle}`,
    emailHtml: (p) => wrapEmail('New Property Match', `
      <p>A new property matching your saved search criteria has been listed.</p>
      <div class="highlight">
        <strong>${escHtml(p.propertyTitle)}</strong><br/>
        <strong>Location:</strong> ${escHtml(p.location)}<br/>
        <strong>Price:</strong> ${escHtml(p.price)}
      </div>
      <p>View the property details on our platform.</p>
    `),
  },

  TRANSACTION_STATUS_CHANGED: {
    title: (p) => {
      const emoji = p.status === 'completed' ? '✅' : p.status === 'failed' ? '❌' : p.status === 'refunded' ? '↩️' : '🔄';
      return `${emoji} Transaction ${p.status.charAt(0).toUpperCase() + p.status.slice(1)}`;
    },
    body: (p) => `Your transaction of ₹${p.amount} (${p.type}) has been marked as ${p.status}.`,
    type: 'info',
    link: () => '/dashboard/user?tab=transactions',
    emailSubject: (p) => `Transaction Update — ₹${p.amount}`,
    emailHtml: (p) => wrapEmail('Transaction Update', `
      <p>Your transaction status has been updated.</p>
      <div class="highlight">
        <strong>Amount:</strong> ₹${escHtml(p.amount)}<br/>
        <strong>Type:</strong> ${escHtml(p.type)}<br/>
        <strong>Status:</strong> ${escHtml(p.status.charAt(0).toUpperCase() + p.status.slice(1))}
      </div>
    `),
  },
};
