import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;
  if (auth.user.role.toLowerCase() !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { slug, name, description, fee, estimatedDays, category } = body || {};

    const updatedService = await db.govtService.update({
      where: { id },
      data: {
        slug,
        name,
        description,
        fee: fee !== undefined ? parseFloat(fee) : undefined,
        estimatedDays: estimatedDays ? parseInt(estimatedDays, 10) : undefined,
        category,
      },
    });

    return NextResponse.json({ success: true, data: updatedService });
  } catch (error) {
    console.error('Error updating govt service:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update govt service' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;
  if (auth.user.role.toLowerCase() !== 'admin') {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }

  try {
    await db.govtService.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Govt service deleted successfully' });
  } catch (error) {
    console.error('Error deleting govt service:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete govt service' },
      { status: 500 }
    );
  }
}
