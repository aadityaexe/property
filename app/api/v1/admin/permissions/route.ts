import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logUserAction } from '@/lib/audit';
import { getAllPermissionsList, getDefaultPermissions } from '@/lib/permissions';

/**
 * Permission Management API — Admin only
 * Manage team member permissions
 */

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId') || '';

  if (userId) {
    // Get permissions for a specific user
    const perm = await db.permission.findUnique({ where: { userId } });
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, firstName: true, lastName: true, email: true, role: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        user,
        customPermissions: perm?.permissions ?? null,
        defaultPermissions: getDefaultPermissions(user?.role || 'user'),
        effectivePermissions: perm?.permissions ?? getDefaultPermissions(user?.role || 'user'),
      },
    });
  }

  // List all team members with their permissions
  const teamMembers = await db.user.findMany({
    where: { role: { in: ['team', 'agent'] } },
    select: { id: true, firstName: true, lastName: true, email: true, role: true },
    orderBy: { createdAt: 'desc' },
  });

  const permissionRecords = await db.permission.findMany({
    where: { userId: { in: teamMembers.map((u) => u.id) } },
  });
  const permMap = new Map(permissionRecords.map((p) => [p.userId, p.permissions]));

  const membersWithPerms = teamMembers.map((u) => ({
    ...u,
    customPermissions: permMap.get(u.id) ?? null,
    effectivePermissions: permMap.get(u.id) ?? getDefaultPermissions(u.role),
  }));

  // Also return all available permissions
  const allPermissions = getAllPermissionsList();

  return NextResponse.json({
    success: true,
    data: { members: membersWithPerms, allPermissions },
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { userId, permissions } = body || {};

  if (!userId || !Array.isArray(permissions)) {
    return NextResponse.json(
      { success: false, message: 'userId and permissions array are required' },
      { status: 400 }
    );
  }

  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
  }

  // Upsert permissions
  const perm = await db.permission.upsert({
    where: { userId },
    create: { userId, permissions },
    update: { permissions },
  });

  await logUserAction(auth.user.userId, 'user.permissions_updated', userId, {
    permissions,
  });

  return NextResponse.json({ success: true, data: perm });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  const body = await req.json();
  const { userId } = body || {};

  if (!userId) {
    return NextResponse.json({ success: false, message: 'userId is required' }, { status: 400 });
  }

  // Delete custom permissions — user will fall back to role defaults
  await db.permission.deleteMany({ where: { userId } });

  await logUserAction(auth.user.userId, 'user.permissions_updated', userId, {
    action: 'reset_to_defaults',
  });

  return NextResponse.json({ success: true, message: 'Permissions reset to defaults' });
}
