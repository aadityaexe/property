import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const rawResult = await db.$runCommandRaw({
      find: "SiteSettings",
      limit: 1
    }) as any;

    let settings = rawResult?.cursor?.firstBatch?.[0];

    if (!settings) {
      settings = {
        logoUrl: null,
        phone: "+91 98765 43210",
        email: "info@rajrealestate.com",
        address: "Ranchi, Jharkhand, India",
        hours: "Mon-Sat, 9AM - 7PM",
        facebook: "https://facebook.com",
        instagram: "https://instagram.com",
        twitter: "https://twitter.com",
        statProperties: 5000,
        statOwners: 1200,
        statDocuments: 3000,
        statRating: 4.8,
        statSupport: 24,
      };
    } else {
      // Map _id to id
      settings.id = settings._id?.$oid || settings._id;
    }
    
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Failed to fetch settings' }, { status: 500 });
  }
}
