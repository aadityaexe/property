import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getUserDashboardStats } from '@/lib/services/dashboard.service';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  const userId = auth.user.userId;

  const data = await getUserDashboardStats(userId);

  return NextResponse.json({
    success: true,
    data,
  });
}
