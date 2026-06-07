import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

export async function PUT(req: NextRequest) {
  try {
    const user = await verifyAuth(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    const rawResult = await db.$runCommandRaw({
      find: "SiteSettings",
      limit: 1
    }) as any;

    let settings = rawResult?.cursor?.firstBatch?.[0];
    
    if (settings) {
      await db.$runCommandRaw({
        update: "SiteSettings",
        updates: [
          {
            q: { _id: settings._id },
            u: { $set: {
              phone: body.phone,
              email: body.email,
              address: body.address,
              hours: body.hours,
              facebook: body.facebook,
              instagram: body.instagram,
              twitter: body.twitter,
              updatedAt: { $date: new Date().toISOString() }
            }}
          }
        ]
      });
      settings = { ...settings, ...body };
    } else {
      const newSettings = {
        phone: body.phone,
        email: body.email,
        address: body.address,
        hours: body.hours,
        facebook: body.facebook,
        instagram: body.instagram,
        twitter: body.twitter,
        updatedAt: { $date: new Date().toISOString() }
      };
      
      const insertResult = await db.$runCommandRaw({
        insert: "SiteSettings",
        documents: [newSettings]
      }) as any;
      
      settings = newSettings;
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Failed to update settings' }, { status: 500 });
  }
}
