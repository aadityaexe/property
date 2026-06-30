import { NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import db from '@/lib/db';

export async function GET(req: Request) {
  try {
    const authResult = await requireAuth(req as any);
    if (!isAuthenticated(authResult)) return authResult;

    const caseRoles = [
      'LEAD_EXECUTIVE', 'TEAM_LEADER', 'VERIFICATION_EXECUTIVE',
      'SURVEYOR', 'QUALITY_CHECK', 'AREA_MANAGER', 'STATE_HEAD', 'ADMIN',
      'admin', 'surveyor', 'team'
    ];

    const users = await db.user.findMany({
      where: {
        role: { in: caseRoles },
        status: 'active'
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true
      }
    });

    const formatted = users.map(u => ({
      id: u.id,
      name: (u.firstName || u.lastName) ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : u.email,
      role: u.role === 'admin' ? 'ADMIN' : u.role === 'surveyor' ? 'SURVEYOR' : u.role.toUpperCase()
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    console.error('Fetch users error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error'  }, { status: 500 });
  }
}
