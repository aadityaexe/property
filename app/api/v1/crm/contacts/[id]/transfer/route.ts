import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { id } = await params;
    const body = await req.json();
    const { assignedToId } = body;

    if (!assignedToId) {
      return NextResponse.json({ success: false, message: 'assignedToId is required' }, { status: 400 });
    }

    // Verify contact exists and user has permission to transfer it (owner or admin)
    const contact = await db.cRMContact.findUnique({
      where: { id }
    });

    if (!contact) {
      return NextResponse.json({ success: false, message: 'Contact not found' }, { status: 404 });
    }

    if (contact.userId !== auth.user.userId && auth.user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized to transfer this contact' }, { status: 403 });
    }

    // Verify the assigned user exists
    const assignedUser = await db.user.findUnique({
      where: { id: assignedToId }
    });

    if (!assignedUser) {
      return NextResponse.json({ success: false, message: 'Assigned user not found' }, { status: 404 });
    }

    // Update contact
    const updatedContact = await db.cRMContact.update({
      where: { id },
      data: {
        assignedToId,
        // Optional: also log an activity for the transfer
      }
    });

    // Create CRM Activity for the transfer
    await db.cRMActivity.create({
      data: {
        userId: auth.user.userId,
        contactId: id,
        type: 'transfer',
        title: 'Lead Transferred',
        notes: `Transferred to ${assignedUser.email}`,
        status: 'completed',
        completedAt: new Date(),
      }
    });

    return NextResponse.json({ success: true, data: updatedContact });
  } catch (error: any) {
    console.error('Error transferring lead:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
