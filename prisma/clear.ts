import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// Collection names as they appear in MongoDB (Prisma maps model names to these)
const COLLECTIONS = [
  'Notification',
  'TourBooking',
  'CRMActivity',
  'ChatMessage',
  'SurveyTask',
  'CommissionRecord',
  'GovtServiceRequest',
  'Inquiry',
  'Document',
  'CRMDeal',
  'ChatConversation',
  'CRMContact',
  'Profile',
  'Property',
  'User',
  'Service',
  'GovtService',
  'Testimonial',
  'BlogPost',
  'HowItWorksStep',
  'AdminTask',
  'UserActivityLog',
  'Transaction',
  'AgentLead',
  'ContactRequest',
  'RateLimit',
  'Permission',
  'LeadAssignment',
  'AuditLog',
  'FollowUp',
  'SiteSettings',
  'PayoutRequest',
  'PropertyNote',
  'Case',
  'CaseTransfer',
  'CaseActivityLog'
] as const

async function main() {
  console.log('🗑️  Clearing all data from database...')

  // Use $runCommandRaw to bypass Prisma's transaction wrapper.
  // MongoDB Atlas free-tier (M0) does not support multi-document transactions,
  // which Prisma uses internally for deleteMany(). Raw delete commands work fine.
  for (const collection of COLLECTIONS) {
    const result = await db.$runCommandRaw({
      delete: collection,
      deletes: [{ q: {}, limit: 0 }],
    }) as { n?: number; ok: number }

    console.log(`  ✓ ${collection.padEnd(20)} ${result.n ?? 0} deleted`)
  }

  console.log('')
  console.log('✅ Database cleared successfully.')
}

main()
  .catch((e) => {
    console.error('❌ Clear failed:', e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())

