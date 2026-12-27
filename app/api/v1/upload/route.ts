import { NextRequest, NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { isAuthenticated, requireRole } from '@/lib/api-auth';
import { hasValidFileSignature, PRIVATE_UPLOAD_FOLDERS } from '@/lib/file-signature';

// 10MB limit (Cloudinary free plan supports up to 10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const VALID_FOLDERS = ['properties', 'avatars', 'documents', 'verification', 'images', 'settings'];

// Allow up to 60 seconds for uploads to prevent Vercel Serverless timeouts
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin', 'user', 'agent', 'seller', 'buyer', 'surveyor', 'government', 'renter']);
    if (!isAuthenticated(auth)) return auth;

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'images';

    if (!file) {
      return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ success: false, message: 'File size exceeds 10MB limit' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ success: false, message: 'Invalid file type. Allowed: JPG, PNG, WEBP, GIF, AVIF, PDF, DOC' }, { status: 400 });
    }

    // Validate folder name
    const safeFolder = VALID_FOLDERS.includes(folder) ? folder : 'images';

    // Convert file to buffer and verify magic bytes match declared MIME type (I38)
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (!hasValidFileSignature(buffer, file.type)) {
      return NextResponse.json(
        { success: false, message: 'File content does not match declared file type.' },
        { status: 415 }
      );
    }

    const base64 = buffer.toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;

    // Determine resource type: PDFs and docs are 'raw', images are 'image'
    const isDocument = file.type === 'application/pdf' ||
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const isPrivate = PRIVATE_UPLOAD_FOLDERS.has(safeFolder);

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `bharat-bhoomi/${safeFolder}`,
      resource_type: isDocument ? 'raw' : 'image',
      // Private KYC/verification uploads require signed download URLs (A9 / I38)
      type: isPrivate ? 'authenticated' : 'upload',
      // Preserve original filename for documents
      ...(isDocument ? { use_filename: true, unique_filename: true } : {}),
    });

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: isDocument ? 'raw' : 'image',
      isPrivate,
      format: result.format,
      width: result.width || null,
      height: result.height || null,
      bytes: result.bytes,
      filename: file.name,
      mimetype: file.type,
      size: file.size,
    }, { status: 201 });

  } catch (error: any) {
    console.error('File upload error:', error);
    return NextResponse.json({ 
      success: false, 
      message: process.env.NODE_ENV === 'production' ? 'File upload failed' : (error?.message || 'Internal server error during file upload')
    }, { status: 500 });
  }
}
