import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const locations = await db.property.findMany({
      select: {
        location: true,
      },
      distinct: ['location'],
      where: {
        status: { in: ['approved', 'active'] },
        location: {
          not: ''
        }
      }
    });

    const uniqueLocations = locations
      .map(p => p.location)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    return NextResponse.json(uniqueLocations);
  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch locations'  },
      { status: 500 }
    );
  }
}
