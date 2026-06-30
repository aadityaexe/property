import { NextRequest, NextResponse } from "next/server";
import { requireRole, isAuthenticated } from "@/lib/api-auth";
import prisma from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    
    const session = { user: auth.user };

    const { searchParams } = new URL(req.url);
    const dateFilter = searchParams.get("date");
    const statusFilter = searchParams.get("status");
    const priorityFilter = searchParams.get("priority");

    let whereClause: any = {
      assignedToId: session.user.userId,
    };

    if (statusFilter) {
      whereClause.status = statusFilter;
    }
    
    if (priorityFilter) {
      whereClause.priority = priorityFilter;
    }

    if (dateFilter === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      whereClause.dueDate = {
        gte: today,
        lt: tomorrow,
      };
    } else if (dateFilter === "upcoming") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      whereClause.dueDate = {
        gte: today,
      };
    }

    const tasks = await prisma.adminTask.findMany({
      where: whereClause,
      orderBy: [
        { status: 'asc' }, // pending first
        { dueDate: 'asc' }, // soonest first
        { priority: 'desc' }, // high priority first
      ],
    });

    return NextResponse.json({ data: tasks });
  } catch (error) {
    console.error("[ADMIN_TASKS_GET]", error);
    return NextResponse.json({ success: false, message: "Internal Server Error"  }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    
    const session = { user: auth.user };

    const body = await req.json();
    const { title, description, priority, dueDate, assignedToId } = body || {};

    if (!title) {
      return NextResponse.json({ success: false, message: "Title is required"  }, { status: 400 });
    }

    const task = await prisma.adminTask.create({
      data: {
        title,
        description,
        priority: priority || 'medium',
        status: 'pending',
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedToId: assignedToId || session.user.userId,
      },
    });

    return NextResponse.json({ data: task });
  } catch (error) {
    console.error("[ADMIN_TASKS_POST]", error);
    return NextResponse.json({ success: false, message: "Internal Server Error"  }, { status: 500 });
  }
}
