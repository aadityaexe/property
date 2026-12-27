import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  }

  if ((auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';

    const where: any = {};
    if (status !== 'all') {
      where.status = status;
    }
    if (search) {
      where.title = { contains: search, mode: 'insensitive' };
    }

    const surveys = await db.surveyTask.findMany({
      where,
      include: {
        surveyor: { select: { id: true, firstName: true, lastName: true, email: true } },
        property: { select: { id: true, title: true, location: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({ success: true, data: surveys });
  } catch (error: any) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const survey = await db.surveyTask.create({
      data: {
        title: body.title,
        taskType: body.taskType,
        surveyorId: body.surveyorId,
        propertyId: body.propertyId && body.propertyId.trim() !== '' ? body.propertyId : null,
        status: body.status || 'assigned',
        priority: body.priority || 'medium',
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        notes: body.notes || null,
        compensation: body.compensation ? parseFloat(body.compensation) : null,
      }
    });

    await db.notification.create({
      data: {
        userId: body.surveyorId,
        title: 'New Survey Task Assigned',
        message: `You have been assigned a new survey task for property: ${body.propertyId ? 'See details' : 'General task'}.`,
        type: 'info',
        link: '/dashboard/surveyor'
      }
    });
    if (body.propertyId && body.propertyId.trim() !== '') {
      await db.property.update({
        where: { id: body.propertyId },
        data: { status: 'surveyor_assigned' }
      });
    }

    return NextResponse.json({ success: true, data: survey });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { id, ...data } = body || {};
    
    if (data.dueDate) data.dueDate = new Date(data.dueDate);
    if (data.compensation !== undefined) data.compensation = data.compensation ? parseFloat(data.compensation) : null;
    if (data.propertyId !== undefined) data.propertyId = data.propertyId && data.propertyId.trim() !== '' ? data.propertyId : null;
    
    // Convert completed status to include completedAt
    if (data.status === 'completed') {
      data.completedAt = new Date();
    }

    const survey = await db.surveyTask.update({
      where: { id },
      data
    });

    return NextResponse.json({ success: true, data: survey });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { id } = (await req.json()) || {};
    await db.surveyTask.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
