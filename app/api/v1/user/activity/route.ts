import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

// Returns a unified activity feed for the current user, combining:
//  - Notifications (most recent)
//  - Tour bookings (as buyer)
//  - Inquiries sent (as buyer)
//  - Inquiries received (as seller, on their properties)
//  - Properties listed / status changes (as seller)
//  - Documents uploaded

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const userId = auth.user.userId;
  const { searchParams } = new URL(req.url);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('pageSize') || searchParams.get('limit') || '30')));

  const [notifications, tourBookings, sentInquiries, incomingInquiries, myProperties, myDocuments] =
    await Promise.all([
      // Notifications
      db.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { id: true, title: true, message: true, isRead: true, createdAt: true },
      }),

      // Tour bookings made by this user
      db.tourBooking.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true, date: true, time: true, status: true, notes: true, createdAt: true,
          property: { select: { id: true, title: true, location: true } },
        },
      }),

      // Inquiries this user sent as buyer
      db.inquiry.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true, status: true, priority: true, notes: true, createdAt: true, updatedAt: true,
          property: { select: { id: true, title: true, location: true } },
        },
      }),

      // Inquiries received on user's listings (as seller)
      db.inquiry.findMany({
        where: { property: { ownerId: userId } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true, status: true, priority: true, createdAt: true,
          property: { select: { id: true, title: true } },
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      }),

      // Properties this user listed
      db.property.findMany({
        where: { ownerId: userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { id: true, title: true, location: true, status: true, price: true, createdAt: true, updatedAt: true },
      }),

      // Documents belonging to this user
      db.document.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { id: true, title: true, type: true, status: true, createdAt: true },
      }),
    ]);

  // ── Normalise into a unified feed ────────────────────────────────────
  type ActivityItem = {
    id: string
    type: string
    title: string
    description: string
    meta?: string
    read?: boolean
    status?: string
    createdAt: Date
  }

  const items: ActivityItem[] = []

  for (const n of notifications) {
    items.push({
      id: `notif-${n.id}`,
      type: 'notification',
      title: n.title,
      description: n.message,
      read: n.isRead,
      createdAt: n.createdAt,
    })
  }

  for (const t of tourBookings) {
    items.push({
      id: `tour-${t.id}`,
      type: 'tour_booking',
      title: `Tour booked: ${t.property?.title ?? 'Property'}`,
      description: `${t.date} at ${t.time}${t.notes ? ` — ${t.notes}` : ''}`,
      status: t.status,
      meta: t.property?.location,
      createdAt: t.createdAt,
    })
  }

  for (const inq of sentInquiries) {
    items.push({
      id: `inq-sent-${inq.id}`,
      type: 'inquiry_sent',
      title: `Inquiry sent: ${inq.property?.title ?? 'Property'}`,
      description: inq.notes ?? `Inquiry status: ${inq.status}`,
      status: inq.status,
      meta: inq.property?.location,
      createdAt: inq.createdAt,
    })
  }

  for (const inq of incomingInquiries) {
    const buyerName = inq.user
      ? `${inq.user.firstName ?? ''} ${inq.user.lastName ?? ''}`.trim() || inq.user.email
      : 'A buyer'
    items.push({
      id: `inq-recv-${inq.id}`,
      type: 'inquiry_received',
      title: `New inquiry on: ${inq.property?.title ?? 'your listing'}`,
      description: `${buyerName} is interested — status: ${inq.status}`,
      status: inq.status,
      createdAt: inq.createdAt,
    })
  }

  for (const p of myProperties) {
    items.push({
      id: `prop-${p.id}`,
      type: 'property_listed',
      title: `Property listed: ${p.title}`,
      description: `${p.location} — status: ${p.status}`,
      status: p.status,
      createdAt: p.createdAt,
    })
  }

  for (const doc of myDocuments) {
    items.push({
      id: `doc-${doc.id}`,
      type: 'document',
      title: `Document: ${doc.title}`,
      description: `Type: ${doc.type} — ${doc.status}`,
      status: doc.status,
      createdAt: doc.createdAt,
    })
  }

  // Sort all by most recent first and cap at limit
  items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  const feed = items.slice(0, limit)

  return NextResponse.json({ success: true, data: feed })
}
