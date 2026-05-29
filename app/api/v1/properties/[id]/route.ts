import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const property = await db.property.findFirst({
    where: { id, status: 'active' },
    include: {
      owner: {
        select: { id: true, firstName: true, lastName: true, phone: true, email: true, profile: true },
      },
    },
  });

  if (!property) {
    return NextResponse.json({ success: false, message: 'Property not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: property });
}
