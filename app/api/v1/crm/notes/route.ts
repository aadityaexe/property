import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

// GET all notes for a specific contact or deal
export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  // Enforce CRM access (Admin or Agent)
  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const contactId = searchParams.get('contactId');
  const dealId = searchParams.get('dealId');

  if (!contactId && !dealId) {
    return NextResponse.json({ success: false, message: 'contactId or dealId is required' }, { status: 400 });
  }

  const where: any = {};
  if (contactId) where.contactId = contactId;
  if (dealId) where.dealId = dealId;

  // Agent check: verify they have access to this contact/deal
  if (auth.user.role === 'agent') {
    if (contactId) {
      const contact = await db.cRMContact.findUnique({ where: { id: contactId } });
      if (contact?.assignedToId !== auth.user.userId) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
    }
    if (dealId) {
      const deal = await db.cRMDeal.findUnique({ where: { id: dealId }, include: { contact: true } });
      if (deal?.contact?.assignedToId !== auth.user.userId) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
    }
  }

  const notes = await db.cRMNote.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, firstName: true, lastName: true } }
    }
  });

  return NextResponse.json({ success: true, data: notes });
}

// POST a new note or communication log
export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  // Enforce CRM access (Admin or Agent)
  if (auth.user.role !== 'admin' && auth.user.role !== 'team' && auth.user.role !== 'agent') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const { contactId, dealId, content, type } = body;

  if (!content) {
    return NextResponse.json({ success: false, message: 'content is required' }, { status: 400 });
  }
  if (!contactId && !dealId) {
    return NextResponse.json({ success: false, message: 'contactId or dealId is required' }, { status: 400 });
  }

  // Agent check
  if (auth.user.role === 'agent') {
    if (contactId) {
      const contact = await db.cRMContact.findUnique({ where: { id: contactId } });
      if (contact?.assignedToId !== auth.user.userId) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
    }
    if (dealId) {
      const deal = await db.cRMDeal.findUnique({ where: { id: dealId }, include: { contact: true } });
      if (deal?.contact?.assignedToId !== auth.user.userId) {
        return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
      }
    }
  }

  const note = await db.cRMNote.create({
    data: {
      userId: auth.user.userId,
      contactId: contactId || undefined,
      dealId: dealId || undefined,
      content,
      type: type || 'note'
    },
    include: {
      user: { select: { id: true, firstName: true, lastName: true } }
    }
  });

  return NextResponse.json({ success: true, data: note }, { status: 201 });
}
