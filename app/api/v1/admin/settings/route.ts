import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;
    const user = auth.user;

    const body = await req.json();
    
    const toNumOr = (val: unknown, fallback: number) => {
      if (val === undefined || val === null || val === '') return fallback;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : fallback;
    };

    const rawResult = await db.$runCommandRaw({
      find: "SiteSettings",
      filter: { singletonKey: "default" },
      limit: 1
    }) as any;

    let settings = rawResult?.cursor?.firstBatch?.[0];
    if (!settings) {
      const fallbackResult = await db.$runCommandRaw({
        find: "SiteSettings",
        limit: 1
      }) as any;
      settings = fallbackResult?.cursor?.firstBatch?.[0];
    }

    const patch: Record<string, any> = {
      singletonKey: "default",
      logoUrl: body.logoUrl !== undefined ? body.logoUrl : (settings?.logoUrl ?? null),
      phone: body.phone !== undefined ? body.phone : settings?.phone,
      email: body.email !== undefined ? body.email : settings?.email,
      address: body.address !== undefined ? body.address : settings?.address,
      hours: body.hours !== undefined ? body.hours : settings?.hours,
      facebook: body.facebook !== undefined ? body.facebook : settings?.facebook,
      instagram: body.instagram !== undefined ? body.instagram : settings?.instagram,
      twitter: body.twitter !== undefined ? body.twitter : settings?.twitter,
      statProperties: toNumOr(body.statProperties, settings?.statProperties ?? 0),
      statOwners: toNumOr(body.statOwners, settings?.statOwners ?? 0),
      statDocuments: toNumOr(body.statDocuments, settings?.statDocuments ?? 0),
      statRating: toNumOr(body.statRating, settings?.statRating ?? 0),
      statSupport: toNumOr(body.statSupport, settings?.statSupport ?? 0),
      updatedAt: { $date: new Date().toISOString() },
    };

    if (settings) {
      await db.$runCommandRaw({
        update: "SiteSettings",
        updates: [{ q: { _id: settings._id }, u: { $set: patch } }]
      });
      settings = { ...settings, ...patch };
    } else {
      await db.$runCommandRaw({
        insert: "SiteSettings",
        documents: [patch]
      });
      settings = patch;
    }

    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Failed to update settings' }, { status: 500 });
  }
}
