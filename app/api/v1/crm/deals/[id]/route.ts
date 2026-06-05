import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const deal = await db.cRMDeal.findUnique({
      where: { id },
      include: {
        contact: true,
        activities: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!deal) {
      return NextResponse.json({ success: false, message: 'Deal not found' }, { status: 404 });
    }

    // Only allow admin or the owner of the deal or the assigned agent
    if (auth.user.role !== 'admin' && deal.userId !== auth.user.userId && deal.contact?.assignedToId !== auth.user.userId) {
       return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json({ success: true, data: deal });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  try {
    const deal = await db.cRMDeal.findUnique({ 
      where: { id },
      include: { contact: true } 
    });
    if (!deal) {
      return NextResponse.json({ success: false, message: 'Deal not found' }, { status: 404 });
    }

    if (auth.user.role !== 'admin' && deal.userId !== auth.user.userId && deal.contact?.assignedToId !== auth.user.userId) {
       return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    const updated = await db.cRMDeal.update({
      where: { id },
      data: {
        ...(body.stage && { stage: body.stage }),
        ...(body.value !== undefined && { value: body.value }),
        ...(body.notes !== undefined && { notes: body.notes }),
      }
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
