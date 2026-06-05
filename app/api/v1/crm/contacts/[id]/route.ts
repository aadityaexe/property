import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if (auth.user.role !== 'admin' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  const where: any = { id };
  if (auth.user.role === 'agent') {
    where.OR = [
      { userId: auth.user.userId },
      { assignedToId: auth.user.userId },
    ];
  }

  const contact = await db.cRMContact.findFirst({
    where,
    include: {
      deals: { orderBy: { createdAt: 'desc' } },
      activities: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  });

  if (!contact) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });

  // Lead Intelligence: Try to find the actual User associated with this contact email
  let leadActivity: any[] = [];
  let savedProperties: any[] = [];
  let leadUserId: string | null = null;

  if (contact.email) {
    const leadUser = await db.user.findUnique({
      where: { email: contact.email }
    });

    if (leadUser) {
      // Get recent activity logs
      leadActivity = await db.userActivityLog.findMany({
        where: { userId: leadUser.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          property: {
            select: { id: true, title: true, price: true }
          }
        }
      });

      // Get saved properties
      if (leadUser.savedPropertyIds && leadUser.savedPropertyIds.length > 0) {
        savedProperties = await db.property.findMany({
          where: { id: { in: leadUser.savedPropertyIds } },
          select: { id: true, title: true, price: true, imageUrl: true, location: true }
        });
      }
      
      leadUserId = leadUser.id;
    }
  }

  // Inject the intelligence into the contact data object
  const contactWithIntelligence = {
    ...contact,
    leadActivity,
    savedProperties,
    leadUserId
  };

  return NextResponse.json({ success: true, data: contactWithIntelligence });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if (auth.user.role !== 'admin' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  const where: any = { id };
  if (auth.user.role === 'agent') {
    where.OR = [
      { userId: auth.user.userId },
      { assignedToId: auth.user.userId },
    ];
  }

  const existing = await db.cRMContact.findFirst({ where });
  if (!existing) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });

  const body = await req.json();
  const { name, email, phone, type, source, status, notes, assignedToId } = body;

  const dataToUpdate: any = { name, email, phone, type, source, status, notes };
  
  if (auth.user.role === 'admin' && assignedToId !== undefined) {
    dataToUpdate.assignedToId = assignedToId;
  }

  const updated = await db.cRMContact.update({
    where: { id },
    data: dataToUpdate,
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  if (auth.user.role !== 'admin' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id } = await params;
  const where: any = { id };
  if (auth.user.role === 'agent') {
    where.OR = [
      { userId: auth.user.userId },
      { assignedToId: auth.user.userId },
    ];
  }

  const existing = await db.cRMContact.findFirst({ where });
  if (!existing) return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });

  await db.cRMContact.delete({ where: { id } });
  return NextResponse.json({ success: true, message: 'Contact deleted' });
}
