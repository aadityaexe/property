import { PrismaClient, CaseType, CasePriority, CaseStatus, UserRole, TransferType } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Starting Advanced Seed for Lead Transfers & Cases...')

  // Fetch users by role
  const admins = await db.user.findMany({ where: { role: 'admin' } })
  const agents = await db.user.findMany({ where: { role: 'agent' } })
  const users = await db.user.findMany({ where: { role: { in: ['user', 'buyer', 'seller'] } } })
  const surveyors = await db.user.findMany({ where: { role: 'surveyor' } })
  const teams = await db.user.findMany({ where: { role: 'team' } })
  
  if (admins.length === 0 || agents.length === 0 || users.length === 0) {
    console.log('Missing essential roles in database. Please run basic seed first.')
    return
  }

  // Fetch some inquiries
  const inquiries = await db.inquiry.findMany({ take: 5 })
  
  if (inquiries.length > 0) {
    console.log('📋 Seeding LeadAssignments and FollowUps...')
    
    // Assign an inquiry to each agent
    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i]
      const inq = inquiries[i % inquiries.length]
      const admin = admins[0]
      
      try {
        await db.leadAssignment.create({
          data: {
            inquiryId: inq.id,
            agentId: agent.id,
            assignedById: admin.id,
            status: 'active',
            notes: 'Please follow up on this hot lead ASAP.',
          }
        })

        await db.inquiry.update({
          where: { id: inq.id },
          data: { 
            assignedAgentId: agent.id,
            leadStatus: 'contacted'
          }
        })

        await db.followUp.create({
          data: {
            inquiryId: inq.id,
            assignedToId: agent.id,
            type: 'call',
            scheduledAt: new Date(Date.now() + 86400000), // tomorrow
            status: 'pending',
            notes: 'Initial discovery call.'
          }
        })

        await db.followUp.create({
          data: {
            inquiryId: inq.id,
            assignedToId: agent.id,
            type: 'email',
            scheduledAt: new Date(Date.now() - 86400000), // yesterday
            completedAt: new Date(),
            outcome: 'interested',
            status: 'completed',
            notes: 'Sent property brochure.'
          }
        })
      } catch (e) {
        // ignore unique constraint errors if already seeded
      }
    }
  }

  // Fetch some properties
  const properties = await db.property.findMany({ take: 3 })
  if (properties.length > 0 && teams.length > 0) {
    console.log('📂 Seeding Cases and Case Transfers (Hierarchy)...')
    
    const prop = properties[0]
    const team = teams[0]
    const user = users[0]
    const admin = admins[0]

    try {
      // Create a new Case for property verification
      const newCase = await db.case.create({
        data: {
          title: `Verification for ${prop.title}`,
          description: 'New property uploaded, needs complete verification flow.',
          caseType: CaseType.PROPERTY_VERIFICATION,
          priority: CasePriority.HIGH,
          createdBy: user.id,
          currentAssignee: team.id,
          currentRole: UserRole.LEAD_EXECUTIVE,
          status: CaseStatus.ASSIGNED,
          propertyId: prop.id,
          workflowStage: 1
        }
      })

      // Create a Case Transfer to simulate assigning from System to Team Lead
      await db.caseTransfer.create({
        data: {
          caseId: newCase.id,
          toUserId: team.id,
          toRole: 'LEAD_EXECUTIVE',
          remarks: 'Auto-assigned to Lead Executive for initial review.',
          transferType: TransferType.TRANSFER
        }
      })

      // Create an escalated case
      const escalatedCase = await db.case.create({
        data: {
          title: `Legal Dispute Check - ${properties[1].title}`,
          description: 'Discrepancy found in title deed.',
          caseType: CaseType.LEGAL_DISPUTE,
          priority: CasePriority.URGENT,
          createdBy: user.id,
          currentAssignee: admin.id,
          currentRole: UserRole.ADMIN,
          status: CaseStatus.ADMIN_REVIEW,
          propertyId: properties[1].id,
          isEscalated: true,
          workflowStage: 5
        }
      })

      // Transfer history for escalated case
      await db.caseTransfer.create({
        data: {
          caseId: escalatedCase.id,
          fromUserId: team.id,
          fromRole: 'LEAD_EXECUTIVE',
          toUserId: admin.id,
          toRole: 'ADMIN',
          remarks: 'Escalating directly to Admin due to legal complexity.',
          transferType: TransferType.ESCALATION
        }
      })

      // If surveyor exists, create a case pending survey
      if (surveyors.length > 0) {
        for (const surveyor of surveyors) {
          const surveyCase = await db.case.create({
            data: {
              title: `Field Survey - ${properties[2].title}`,
              description: 'Requires on-site physical measurement.',
              caseType: CaseType.PROPERTY_VERIFICATION,
              priority: CasePriority.MEDIUM,
              createdBy: user.id,
              currentAssignee: surveyor.id,
              currentRole: UserRole.SURVEYOR,
              status: CaseStatus.SURVEY_PENDING,
              propertyId: properties[2].id,
              workflowStage: 3
            }
          })

          await db.caseTransfer.create({
            data: {
              caseId: surveyCase.id,
              fromUserId: team.id,
              fromRole: 'LEAD_EXECUTIVE',
              toUserId: surveyor.id,
              toRole: 'SURVEYOR',
              remarks: 'Assigned to Surveyor for physical inspection.',
              transferType: TransferType.TRANSFER
            }
          })
        }
      }

      // Seed Documents for Verification
      console.log('📄 Seeding Documents for Verification...')
      await db.document.create({
        data: {
          title: 'Identity Proof (Aadhaar)',
          url: 'https://example.com/docs/aadhaar.pdf',
          type: 'identity',
          status: 'pending',
          userId: user.id,
          propertyId: prop.id
        }
      })
      await db.document.create({
        data: {
          title: 'Property Title Deed',
          url: 'https://example.com/docs/deed.pdf',
          type: 'property',
          status: 'approved',
          userId: user.id,
          propertyId: prop.id
        }
      })

      // Seed GovtServiceRequests
      console.log('🏛️ Seeding Govt Service Requests...')
      await db.govtServiceRequest.create({
        data: {
          userId: user.id,
          propertyId: prop.id,
          serviceType: 'Mutation',
          status: 'pending',
          fee: 5000,
          notes: 'Name transfer required after sale.',
          assignedToId: admin.id
        }
      })
      await db.govtServiceRequest.create({
        data: {
          userId: user.id,
          propertyId: properties[1]?.id,
          serviceType: 'Property Tax Payment',
          status: 'approved',
          fee: 1500,
          notes: 'Annual tax paid.',
        }
      })
    } catch(e) {}
  }

  // 9. Agent Leads (direct CRM)
  if (agents.length > 0) {
    console.log('👤 Seeding direct Agent Leads...')
    for (const agent of agents) {
      try {
        await db.agentLead.create({
          data: {
            agentId: agent.id,
            name: 'Rahul Sharma',
            interest: 'Looking for a 3BHK in Morabadi',
            budget: '₹80L - ₹90L',
            status: 'Hot',
            contactPhone: '+919999988888',
            contactEmail: 'rahul.sharma@example.com'
          }
        })
        await db.agentLead.create({
          data: {
            agentId: agent.id,
            name: 'Sneha Gupta',
            interest: 'Commercial space on Main Road',
            budget: '₹40k/month',
            status: 'Warm',
            contactPhone: '+918888877777',
            contactEmail: 'sneha.gupta@example.com'
          }
        })
      } catch(e) {}
    }
  }

  console.log('✅ Advanced Seeding Complete!')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())
