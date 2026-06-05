import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    // We can also allow anonymous tracking using a session ID, but for now we require auth.
    // Let's just return 200 for anonymous so we don't break the frontend, but we won't log it to a specific user.
    return NextResponse.json({ success: true, message: 'anonymous' });
  }

  try {
    const body = await req.json();
    const { action, propertyId, details } = body;

    if (!action) {
      return NextResponse.json({ success: false, message: 'Action is required' }, { status: 400 });
    }

    // Log the activity
    await db.userActivityLog.create({
      data: {
        userId: auth.user.userId,
        propertyId: propertyId || null,
        action,
        details: details ? JSON.stringify(details) : null,
      },
    });

    // If it's a high intent action, maybe we want to create/update a CRM contact for the property owner.
    // We will handle that in the property/inquiry routes or we can handle it here.
    if (['inquiry', 'save'].includes(action) && propertyId) {
      const property = await db.property.findUnique({
        where: { id: propertyId },
        select: { ownerId: true }
      });

      if (property && property.ownerId !== auth.user.userId) {
        // Create or update a CRM contact for the property owner
        const existingContact = await db.cRMContact.findFirst({
          where: {
            userId: property.ownerId, // owner of the property
            email: auth.user.email,
          }
        });

        if (!existingContact) {
          await db.cRMContact.create({
            data: {
              userId: property.ownerId, // the agent/owner
              name: auth.user.firstName ? `${auth.user.firstName} ${auth.user.lastName || ''}`.trim() : auth.user.email.split('@')[0],
              email: auth.user.email,
              phone: auth.user.phone,
              type: 'lead',
              source: `Property ${action}`,
              interestLevel: action === 'inquiry' ? 'hot' : 'warm',
              notes: `User performed ${action} on property ${propertyId}`,
            }
          });
        } else {
          // Update existing contact's interest level if needed
          await db.cRMContact.update({
            where: { id: existingContact.id },
            data: {
              interestLevel: action === 'inquiry' ? 'hot' : 'warm',
              updatedAt: new Date(),
            }
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error logging user activity:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
