import { NextRequest, NextResponse } from "next/server";
import { requireRole, isAuthenticated } from "@/lib/api-auth";
import prisma from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    
    const session = { user: auth.user };
    const { id } = await params;
    const body = await req.json();

    const existingTask = await prisma.adminTask.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json({ success: false, message: "Task not found"  }, { status: 404 });
    }

    if (existingTask.assignedToId !== session.user.userId && (session.user.role || '').toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ success: false, message: "Unauthorized"  }, { status: 403 });
    }

    const task = await prisma.adminTask.update({
      where: { id },
      data: {
        title: body.title,
        description: body.description,
        status: body.status,
        priority: body.priority,
        dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      },
    });

    return NextResponse.json({ data: task });
  } catch (error) {
    console.error("[ADMIN_TASKS_PATCH]", error);
    return NextResponse.json({ success: false, message: "Internal Server Error"  }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    
    const session = { user: auth.user };
    const { id } = await params;

    const existingTask = await prisma.adminTask.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json({ success: false, message: "Task not found"  }, { status: 404 });
    }

    if (existingTask.assignedToId !== session.user.userId && (session.user.role || '').toUpperCase() !== 'ADMIN') {
      return NextResponse.json({ success: false, message: "Unauthorized"  }, { status: 403 });
    }

    await prisma.adminTask.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[ADMIN_TASKS_DELETE]", error);
    return NextResponse.json({ success: false, message: "Internal Server Error"  }, { status: 500 });
  }
}
