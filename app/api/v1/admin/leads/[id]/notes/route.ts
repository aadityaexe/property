import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logLeadAction } from '@/lib/audit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin', 'team', 'agent']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const { notes } = (await req.json()) || {};

  if (!notes?.trim()) {
    return NextResponse.json({ success: false, message: 'Notes are required' }, { status: 400 });
  }

  const existing = await db.inquiry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: 'Lead not found' }, { status: 404 });
  }

  const userRole = (auth.user.role || '').toUpperCase();
  const isAdmin = userRole === 'ADMIN';
  const isAssigned =
    existing.assignedAgentId === auth.user.userId || existing.agentId === auth.user.userId;

  if (!isAdmin && !isAssigned) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  // Create an audit log entry for the note
  await logLeadAction(auth.user.userId, 'note.added', id, { notes });

  return NextResponse.json({ success: true, message: 'Note added successfully' });
}
