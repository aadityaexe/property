import { NextRequest, NextResponse } from 'next/server';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { PropertyWorkflowService } from '@/lib/services/property-workflow.service';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Only owners or admins can submit for verification
  const auth = await requireRole(req, ['user', 'admin', 'seller']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { id } = await params;
    
    // Pass user ID (the owner/submitter)
    const newCase = await PropertyWorkflowService.submitForVerification(id, auth.user.userId);
    
    // Sync to calculate initial score (should be low since it's just submitted)
    await PropertyWorkflowService.syncPropertyWithCase(newCase.id);

    return NextResponse.json({
      success: true,
      message: 'Property successfully submitted for verification',
      caseId: newCase.id
    });
  } catch (error: any) {
    console.error('Failed to submit for verification:', error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (error.message || 'Internal Server Error') }, { status: 500 });
  }
}
