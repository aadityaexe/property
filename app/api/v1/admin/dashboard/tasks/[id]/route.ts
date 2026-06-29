import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const task = await prisma.surveyTask.findUnique({
      where: { id }
    });

    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    const updatedTask = await prisma.surveyTask.update({
      where: { id },
      data: {
        status: 'completed',
        completedAt: new Date(),
      }
    });

    return NextResponse.json({ success: true, data: updatedTask });
  } catch (error: any) {
    console.error("Task completion API Error:", error);
    return NextResponse.json({ success: false, error: 'Failed to complete task' }, { status: 500 });
  }
}
