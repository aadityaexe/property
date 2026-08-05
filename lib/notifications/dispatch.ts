/**
 * Notification Dispatch Engine
 *
 * Unified `notifyUser()` function that:
 *  (a) Writes an in-app Notification row to the database
 *  (b) Fetches user email
 *  (c) Sends an email via lib/mailer.ts (if the event has email templates)
 *
 * Email failures are caught silently — they never block the response.
 */

import db from '@/lib/db';
import { sendMail } from '@/lib/mailer';
import {
  type NotificationEventType,
  NOTIFICATION_EVENTS,
} from './events';

/**
 * Send an in-app notification and (optionally) an email for a platform event.
 *
 * @param userId   - Target user's ID
 * @param event    - Event type from the registry (e.g. 'PROPERTY_VERIFIED')
 * @param payload  - Key-value payload used to hydrate templates
 */
export async function notifyUser(
  userId: string,
  event: NotificationEventType,
  payload: Record<string, string> = {}
): Promise<void> {
  const template = NOTIFICATION_EVENTS[event];
  if (!template) {
    console.error(`[notifyUser] Unknown event type: ${event}`);
    return;
  }

  const title = template.title(payload);
  const message = template.body(payload);

  // Resolve the notification type — handle function-typed `type` for dynamic events
  let notificationType: string = 'info';
  if (typeof template.type === 'function') {
    notificationType = (template.type as (p: Record<string, string>) => string)(payload);
  } else {
    notificationType = template.type;
  }

  const link = template.link ? template.link(payload) : undefined;

  // ── (a) Write in-app notification ──────────────────────────────────────────
  try {
    await db.notification.create({
      data: {
        userId,
        title,
        message,
        type: notificationType,
        link,
      },
    });
  } catch (error) {
    console.error(`[notifyUser] Failed to create in-app notification for ${event}:`, error);
    // Don't return — still attempt email below
  }

  // ── (b) + (c) Send email if templates exist ────────────────────────────────
  if (!template.emailSubject || !template.emailHtml) {
    return; // No email for this event type
  }

  try {
    // Fetch user email
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user?.email) {
      return; // No email on file
    }

    const subject = template.emailSubject(payload);
    const html = template.emailHtml(payload);

    await sendMail({ to: user.email, subject, html });
  } catch (error) {
    // Email failure must never block the underlying transaction/response
    console.error(`[notifyUser] Email send failed for ${event} → userId=${userId}:`, error);
  }
}
