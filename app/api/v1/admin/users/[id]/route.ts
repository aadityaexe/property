import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logUserAction } from '@/lib/audit';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true, email: true, firstName: true, lastName: true,
      phone: true, role: true, status: true, createdAt: true, profile: true,
    },
  });

  if (!user) return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
  return NextResponse.json({ success: true, data: user });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;
  const body = await req.json();
  const { role, status, firstName, lastName, email, phone } = body || {};

  const VALID_APP_ROLES = [
    'USER', 'BUYER', 'SELLER', 'RENTER', 'AGENT', 'SURVEYOR', 'GOVERNMENT', 'ADMIN',
    'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE', 'QUALITY_CHECK',
    'AREA_MANAGER', 'STATE_HEAD',
  ];
  const validStatuses = ['active', 'suspended', 'banned'];

  const normalizedRole = typeof role === 'string' ? role.trim().toUpperCase() : undefined;
  const normalizedStatus = typeof status === 'string' ? status.trim().toLowerCase() : undefined;

  if (role !== undefined && (!normalizedRole || !VALID_APP_ROLES.includes(normalizedRole))) {
    return NextResponse.json({ success: false, message: 'Invalid role' }, { status: 400 });
  }
  if (status !== undefined && (!normalizedStatus || !validStatuses.includes(normalizedStatus))) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  // Prevent admin self-lockout or self-demotion
  if (id === auth.user.userId) {
    if (normalizedStatus && normalizedStatus !== 'active') {
      return NextResponse.json({ success: false, message: 'Cannot suspend or ban your own account' }, { status: 400 });
    }
    if (normalizedRole && normalizedRole !== 'ADMIN') {
      return NextResponse.json({ success: false, message: 'Cannot remove your own admin role' }, { status: 400 });
    }
  }

  const updateData: any = {};
  if (normalizedRole !== undefined) updateData.role = normalizedRole;
  if (normalizedStatus !== undefined) updateData.status = normalizedStatus;
  if (normalizedRole !== undefined || normalizedStatus !== undefined) {
    const existingTarget = await db.user.findUnique({ where: { id }, select: { sessionVersion: true } });
    updateData.sessionVersion = (existingTarget?.sessionVersion ?? 0) + 1;
  }
  if (firstName !== undefined) updateData.firstName = firstName;
  if (lastName !== undefined) updateData.lastName = lastName;
  if (email !== undefined) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone;

  const updated = await db.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true, email: true, firstName: true, lastName: true, phone: true, role: true, status: true, profile: true, createdAt: true
    },
  });

  if (normalizedRole) {
    await logUserAction(auth.user.userId, 'user.role_changed', id, { newRole: normalizedRole });
  }
  if (normalizedStatus) {
    await logUserAction(auth.user.userId, 'user.status_changed', id, { newStatus: normalizedStatus });
  }

  return NextResponse.json({ success: true, data: updated });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(req, context);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { id } = await params;

  // Prevent admin from deleting themselves
  if (id === auth.user.userId) {
    return NextResponse.json(
      { success: false, message: 'Cannot delete your own account' },
      { status: 400 }
    );
  }

  await db.user.delete({ where: { id } });

  await logUserAction(auth.user.userId, 'user.deleted', id);

  return NextResponse.json({ success: true, message: 'User deleted' });
}
