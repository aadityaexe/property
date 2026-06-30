import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function POST(req: Request) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;
    const { user } = authResult;

    const body = await req.json();
    const { title, description, caseType, priority } = body || {};

    if (!title) {
      return NextResponse.json({ success: false, message: 'Title is required'  }, { status: 400 });
    }

    const newCase = await db.case.create({
      data: {
        title,
        description,
        caseType: caseType || 'PROPERTY_VERIFICATION',
        priority: priority || 'LOW',
        createdBy: user.userId,
        currentRole: 'LEAD_EXECUTIVE',
        status: 'CREATED',
        workflowStage: 1
      }
    });

    await db.caseActivityLog.create({
      data: {
        caseId: newCase.id,
        userId: user.userId,
        action: 'CREATED',
        newValue: JSON.stringify({ status: 'CREATED', role: 'LEAD_EXECUTIVE', caseType: caseType || 'PROPERTY_VERIFICATION', priority: priority || 'LOW' }),
      }
    });

    return NextResponse.json({ success: true, data: newCase }, { status: 201 });
  } catch (error) {
    console.error('Case creation error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error'  }, { status: 500 });
  }
}
