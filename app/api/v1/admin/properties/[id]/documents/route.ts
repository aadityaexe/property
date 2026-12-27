import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import { logPropertyAction } from '@/lib/audit';
import cloudinary from '@/lib/cloudinary';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth) || (auth.user.role || '').toUpperCase() !== 'ADMIN') {
    return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
  }

  const { id: propertyId } = await params;

  try {
    const formData = await req.formData();
    const title = formData.get('title') as string;
    const file = formData.get('file') as File;

    if (!title || !file) {
      return NextResponse.json({ success: false, message: 'Title and file are required' }, { status: 400 });
    }

    // Convert file to base64 data URI for Cloudinary upload
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;

    // Determine if it's a document (PDF/DOC) or image
    const isDoc = file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'bharat-bhoomi/documents',
      resource_type: isDoc ? 'raw' : 'image',
      use_filename: true,
      unique_filename: true,
    });

    const fileUrl = result.secure_url;

    const document = await db.document.create({
      data: {
        title,
        url: fileUrl,
        type: file.type.includes('pdf') ? 'application/pdf' : 'image/jpeg',
        status: 'verified', // Admin uploaded, auto verified
        propertyId,
        userId: auth.user.userId,
      }
    });

    await logPropertyAction(auth.user.userId, 'property.document_uploaded', propertyId, { documentId: document.id });

    return NextResponse.json({ success: true, data: document });
  } catch (error: any) {
    console.error('Document upload error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
