import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    const user = auth.user;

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
              logoUrl: body.logoUrl !== undefined ? body.logoUrl : settings.logoUrl,
              phone: body.phone,
              email: body.email,
              address: body.address,
              hours: body.hours,
              facebook: body.facebook,
              instagram: body.instagram,
              twitter: body.twitter,
              statProperties: Number(body.statProperties) || 5000,
              statOwners: Number(body.statOwners) || 1200,
              statDocuments: Number(body.statDocuments) || 3000,
              statRating: Number(body.statRating) || 4.8,
              statSupport: Number(body.statSupport) || 24,
              updatedAt: { $date: new Date().toISOString() }
            }}
          }
        ]
      });
      settings = { ...settings, ...body };
    } else {
      const newSettings = {
        logoUrl: body.logoUrl || null,
        phone: body.phone,
        email: body.email,
        address: body.address,
        hours: body.hours,
        facebook: body.facebook,
        instagram: body.instagram,
        twitter: body.twitter,
        statProperties: Number(body.statProperties) || 5000,
        statOwners: Number(body.statOwners) || 1200,
        statDocuments: Number(body.statDocuments) || 3000,
        statRating: Number(body.statRating) || 4.8,
        statSupport: Number(body.statSupport) || 24,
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
