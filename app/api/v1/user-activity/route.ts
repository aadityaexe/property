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

    // Calculate lead score increment based on action
    let scoreIncrement = 0;
    switch (action) {
      case 'view':
        scoreIncrement = 5;
        break;
      case 'save':
        scoreIncrement = 15;
        break;
      case 'inquiry':
        scoreIncrement = 30;
        break;
      case 'tour_booking':
        scoreIncrement = 50;
        break;
      default:
        scoreIncrement = 1;
    }

    // If it's a high intent action, maybe we want to create/update a CRM contact for the property owner.
    if (['view', 'save', 'inquiry', 'tour_booking'].includes(action) && propertyId) {
      const property = await db.property.findUnique({
        where: { id: propertyId },
        select: { ownerId: true }
      });

      if (property && property.ownerId !== auth.user.userId) {
        // Fetch full user details from DB since TokenPayload does not contain name, email or phone
        const currentUser = await db.user.findUnique({
          where: { id: auth.user.userId }
        });

        if (currentUser) {
          // Create or update a CRM contact for the property owner
          const existingContact = await db.cRMContact.findFirst({
            where: {
              userId: property.ownerId, // owner of the property
              email: currentUser.email,
            }
          });

          if (!existingContact) {
            await db.cRMContact.create({
              data: {
                userId: property.ownerId, // the agent/owner
                name: currentUser.firstName ? `${currentUser.firstName} ${currentUser.lastName || ''}`.trim() : currentUser.email.split('@')[0],
                email: currentUser.email,
                phone: currentUser.phone,
                type: 'lead',
              source: `Property ${action}`,
              interestLevel: action === 'inquiry' ? 'hot' : action === 'save' ? 'warm' : 'low',
              notes: `User performed ${action} on property ${propertyId}`,
              leadScore: scoreIncrement,
            }
          });
        } else {
          // Update existing contact's interest level and score
          await db.cRMContact.update({
            where: { id: existingContact.id },
            data: {
              interestLevel: action === 'inquiry' ? 'hot' : action === 'save' ? 'warm' : existingContact.interestLevel,
              leadScore: { increment: scoreIncrement },
              updatedAt: new Date(),
            }
          });
        }
      }
    }
  }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error logging user activity:', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
