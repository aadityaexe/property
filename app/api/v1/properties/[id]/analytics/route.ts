import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { PropertyWorkflowService } from '@/lib/services/property-workflow.service';
import { extractTokenFromHeader, verifyToken } from '@/lib/auth';

const PUBLIC_STATUSES = ['approved', 'active'];
const STAFF_ROLES = new Set([
  'ADMIN',
  'LEAD_EXECUTIVE',
  'TEAM_LEADER',
  'VERIFICATION_EXECUTIVE',
  'QUALITY_CHECK',
  'AREA_MANAGER',
  'STATE_HEAD',
  'SURVEYOR',
]);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    let token = extractTokenFromHeader(req.headers.get('authorization'));
    if (!token) token = req.cookies.get('token')?.value || null;
    const caller = token ? verifyToken(token) : null;
    const callerRole = (caller?.role || '').toUpperCase();
    const isStaffOrAdmin = Boolean(caller && STAFF_ROLES.has(callerRole));
    
    // Fetch property and its associated verification case
    const property = await db.property.findUnique({
      where: { id },
      include: {
        cases: {
          where: { caseType: 'PROPERTY_VERIFICATION' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            transfers: isStaffOrAdmin
              ? {
                  orderBy: { createdAt: 'desc' },
                  include: {
                    fromUser: { select: { id: true, firstName: true, lastName: true, role: true } },
                    toUser: { select: { id: true, firstName: true, lastName: true, role: true } }
                  }
                }
              : false
          }
        }
      }
    });

    if (!property) {
      return NextResponse.json({ success: false, error: 'Property not found' }, { status: 404 });
    }

    const isOwner = Boolean(caller && caller.userId === property.ownerId);
    const isPubliclyVisible = PUBLIC_STATUSES.includes((property.status || '').toLowerCase());

    if (!isPubliclyVisible && !isOwner && !isStaffOrAdmin) {
      return NextResponse.json({ success: false, error: 'Property not found' }, { status: 404 });
    }

    const verificationCase = property.cases[0];

    // Compute fresh metrics
    const trustScore = verificationCase ? PropertyWorkflowService.calculateTrustScore(verificationCase.status, property) : property.trustScore || 0;
    const riskLevel = verificationCase ? PropertyWorkflowService.calculateRisk(property, verificationCase.status) : property.riskLevel || 'HIGH';
    const progress = verificationCase ? PropertyWorkflowService.getProgress(verificationCase.status) : 0;
    // Internal staff transfer metadata is restricted to authorized staff/admin only
    const timeline = isStaffOrAdmin && verificationCase ? (verificationCase as any).transfers || [] : [];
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
