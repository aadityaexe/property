import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['surveyor', 'admin']);
  if (!isAuthenticated(auth)) return auth;

  const userId = auth.user.userId;

  const [tasks, user] = await Promise.all([
    db.surveyTask.findMany({
      where: { surveyorId: userId },
      select: { status: true, compensation: true, rating: true },
    }),
    db.user.findUnique({
      where: { id: userId },
      select: { firstName: true, lastName: true, profile: true },
    }),
  ]);

  const totalEarned = tasks
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + (t.compensation || 0), 0);

  const pendingEarnings = tasks
    .filter((t) => t.status !== 'completed' && t.status !== 'cancelled')
    .reduce((sum, t) => sum + (t.compensation || 0), 0);

  const ratings = tasks.filter((t) => t.rating !== null).map((t) => t.rating as number);
  const avgRating = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  return NextResponse.json({
    success: true,
    data: {
      profile: user,
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === 'completed').length,
      activeTasks: tasks.filter((t) => ['assigned', 'in_progress'].includes(t.status)).length,
      totalEarned,
      pendingEarnings,
      avgRating: parseFloat(avgRating.toFixed(2)),
      totalRatings: ratings.length,
    },
  });
}
