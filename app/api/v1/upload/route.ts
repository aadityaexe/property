import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isAuthenticated } from '@/lib/api-auth';
import cloudinary from '@/lib/cloudinary';
import { UploadApiResponse } from 'cloudinary';

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'application/pdf',
];

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// Valid folder slugs to prevent path traversal
const VALID_FOLDERS = ['properties', 'avatars', 'documents', 'verification', 'images'];

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (!isAuthenticated(auth)) return auth;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid form data' },
      { status: 400 }
    );
  }

  const file = formData.get('file') as File | null;
  const rawFolder = (formData.get('folder') as string | null) ?? 'images';

  if (!file) {
    return NextResponse.json({ success: false, message: 'No file provided' }, { status: 400 });
  }

  // Validate MIME type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { success: false, message: `File type not allowed. Allowed: ${ALLOWED_TYPES.join(', ')}` },
      { status: 400 }
    );
  }

  // Validate size
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { success: false, message: 'File too large. Maximum size is 10 MB.' },
      { status: 400 }
    );
  }

  // Sanitise folder
  const folder = VALID_FOLDERS.includes(rawFolder) ? rawFolder : 'images';

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Determine resource type
  const resourceType = file.type === 'application/pdf' ? 'raw' : 'image';

  let result: UploadApiResponse;
  try {
    result = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: `property-app/${folder}`,
            resource_type: resourceType,
            // Auto-generate a unique public_id
            use_filename: false,
            unique_filename: true,
          },
          (error, res) => {
            if (error || !res) reject(error ?? new Error('Upload failed'));
            else resolve(res);
          }
        )
        .end(buffer);
    });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    return NextResponse.json(
      { success: false, message: 'Upload to Cloudinary failed. Check server credentials.' },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      url: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      width: result.width ?? null,
      height: result.height ?? null,
      bytes: result.bytes,
    },
  });
}
