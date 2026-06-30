import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { PropertyWorkflowService } from '@/lib/services/property-workflow.service';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Fetch property and its associated verification case
    const property = await db.property.findUnique({
      where: { id },
      include: {
        cases: {
          where: { caseType: 'PROPERTY_VERIFICATION' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            transfers: {
              orderBy: { createdAt: 'desc' },
              include: {
                fromUser: { select: { id: true, firstName: true, lastName: true, role: true } },
                toUser: { select: { id: true, firstName: true, lastName: true, role: true } }
              }
            }
          }
        }
      }
    });

    if (!property) {
      return NextResponse.json({ success: false, error: 'Property not found' }, { status: 404 });
    }

    const verificationCase = property.cases[0];

    // Compute fresh metrics
    const trustScore = verificationCase ? PropertyWorkflowService.calculateTrustScore(verificationCase.status, property) : property.trustScore || 0;
    const riskLevel = verificationCase ? PropertyWorkflowService.calculateRisk(property, verificationCase.status) : property.riskLevel || 'HIGH';
    const progress = verificationCase ? PropertyWorkflowService.getProgress(verificationCase.status) : 0;
    const timeline = verificationCase ? verificationCase.transfers : [];
    const status = verificationCase ? verificationCase.status : 'UNSUBMITTED';

    return NextResponse.json({
      success: true,
      data: {
        trustScore,
        riskLevel,
        progress,
        status,
        timeline,
        verifiedBadge: property.verifiedBadge,
        isVerified: property.isVerified
      }
    });
  } catch (error: any) {
    console.error('Failed to fetch analytics:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
