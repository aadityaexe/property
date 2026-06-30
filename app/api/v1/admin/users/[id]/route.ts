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

  const validRoles = ['user', 'agent', 'surveyor', 'government', 'admin', 'renter'];
  const validStatuses = ['active', 'suspended', 'banned'];

  if (role && !validRoles.includes(role)) {
    return NextResponse.json({ success: false, message: 'Invalid role' }, { status: 400 });
  }
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ success: false, message: 'Invalid status' }, { status: 400 });
  }

  const updateData: any = {};
  if (role !== undefined) updateData.role = role;
  if (status !== undefined) updateData.status = status;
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

  if (role) {
    await logUserAction(auth.user.userId, 'user.role_changed', id, { newRole: role });
  }
  if (status) {
    await logUserAction(auth.user.userId, 'user.status_changed', id, { newStatus: status });
  }

  return NextResponse.json({ success: true, data: updated });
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
