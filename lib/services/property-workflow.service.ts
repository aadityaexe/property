import db from '../db';
import { CaseTransferService } from './case-transfer.service';
import { CaseStatus, AppRole } from '@prisma/client';

export class PropertyWorkflowService {
  /**
   * Calculate Trust Score dynamically based on verification status
   */
  static calculateTrustScore(caseStatus: CaseStatus, property: any): number {
    let score = 0;

    // Data Completeness Check (10 points max)
    if (property.imageUrl || property.imageUrls?.length > 0) score += 3;
    if (property.documents?.length > 0) score += 4;
    if (property.location && property.price) score += 3;

    // Verification Stages Weights
    switch (caseStatus) {
      case 'SURVEY_PENDING':
        score += 25; // Docs verified
        break;
      case 'SURVEY_COMPLETED':
      case 'QC_PENDING':
        score += 50; // Docs + Survey verified
        break;
      case 'QC_APPROVED':
      case 'AM_REVIEW':
      case 'STATE_APPROVAL':
        score += 50; // Awaiting higher approval
        break;
      case 'ADMIN_REVIEW':
        score += 70; // State approved
        break;
      case 'PUBLISHED':
        score += 90; // Admin Approved (Total 10 + 25 + 25 + 20 + 20)
        break;
      case 'CLOSED':
        score += 90;
        break;
      default:
        break;
    }

    return Math.min(100, score);
  }

  /**
   * Risk Assessment calculation
   */
  static calculateRisk(property: any, caseStatus: CaseStatus): 'LOW' | 'MEDIUM' | 'HIGH' {
    if (caseStatus === 'REJECTED' || caseStatus === 'RETURNED') return 'HIGH';
    if (!property.documents || property.documents.length === 0) return 'HIGH';
    
    // In a real scenario, this would check mismatching survey vs owner documents
    if (caseStatus === 'CREATED' || caseStatus === 'ASSIGNED') return 'MEDIUM';
    
    if (caseStatus === 'QC_APPROVED' || caseStatus === 'STATE_APPROVAL' || caseStatus === 'PUBLISHED') {
      return 'LOW';
    }

    return 'MEDIUM';
  }

  /**
   * Progress Percentage calculation
   */
  static getProgress(caseStatus: CaseStatus): number {
    switch (caseStatus) {
      case 'CREATED': return 10;
      case 'ASSIGNED': return 20;
      case 'UNDER_VERIFICATION': return 30;
      case 'SURVEY_PENDING': return 40;
      case 'SURVEY_COMPLETED': return 60;
      case 'QC_PENDING': return 70;
      case 'QC_APPROVED': return 80;
      case 'AM_REVIEW': return 85;
      case 'STATE_APPROVAL': return 90;
      case 'ADMIN_REVIEW': return 95;
      case 'PUBLISHED': return 100;
      default: return 0;
    }
  }

  /**
   * Submit Property for Verification
   */
  static async submitForVerification(propertyId: string, userId: string, userRole?: string) {
    return db.$transaction(async (tx) => {
      const property = await tx.property.findUnique({ where: { id: propertyId } });
      if (!property) throw new Error("Property not found");

      const isAdmin = (userRole || '').toUpperCase() === 'ADMIN';
      if (!isAdmin && property.ownerId !== userId) {
        throw new Error("Unauthorized to submit this property for verification");
      }

      // Check if case already exists
      const existingCase = await tx.case.findFirst({
        where: { propertyId, caseType: 'PROPERTY_VERIFICATION' }
      });

      if (existingCase && !['CLOSED', 'REJECTED'].includes(existingCase.status)) {
        throw new Error("Property is already undergoing verification");
      }

      // Update property status
      await tx.property.update({
        where: { id: propertyId },
        data: { status: 'submitted' }
      });

      // Spawn the Case
      const newCase = await tx.case.create({
        data: {
          title: `Verification: ${property.title}`,
          description: `Property Verification Journey for ${property.title} located at ${property.location}.`,
          caseType: 'PROPERTY_VERIFICATION',
          priority: 'MEDIUM',
          createdBy: userId,
          currentRole: 'LEAD_EXECUTIVE',
          status: 'CREATED',
          propertyId: property.id
        }
      });

      return newCase;
    });
  }

  /**
   * Update Property attributes when its Case status changes.
   * Accepts an optional Prisma TransactionClient so writes stay atomic inside transactions (I19).
   */
  static async syncPropertyWithCase(caseId: string, txClient?: any) {
    const client = txClient || db;
    const caseItem = await client.case.findUnique({
      where: { id: caseId },
      include: { property: { include: { documents: true } } }
    });

    if (!caseItem || !caseItem.propertyId || !caseItem.property) return;

    const trustScore = this.calculateTrustScore(caseItem.status, caseItem.property);
    const riskLevel = this.calculateRisk(caseItem.property, caseItem.status);

    let isVerified = caseItem.property.isVerified;
    let publishedAt = caseItem.property.publishedAt;
    let propertyStatus = caseItem.property.status;

    if (caseItem.status === 'PUBLISHED') {
      isVerified = true;
      publishedAt = publishedAt || new Date();
      propertyStatus = 'approved';
    } else if (caseItem.status === 'REJECTED') {
      isVerified = false;
      propertyStatus = 'rejected';
    } else if (caseItem.status === 'CLOSED') {
      // A3: Closing a case keeps an already-published listing published
      if (['approved', 'active'].includes((caseItem.property.status || '').toLowerCase())) {
        propertyStatus = caseItem.property.status;
      }
    } else {
      isVerified = false;
      propertyStatus = 'pending';
    }

    await client.property.update({
      where: { id: caseItem.propertyId },
      data: {
        trustScore,
        riskLevel,
        verifiedBadge: isVerified,
        isVerified,
        publishedAt,
        status: propertyStatus
      }
    });

    return { trustScore, riskLevel, isVerified, progress: this.getProgress(caseItem.status) };
  }
}
