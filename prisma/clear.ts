import { PrismaClient } from '@prisma/client'

const ALLOWED_DBS = new Set(['property_test', 'property_staging'])
const isExecute = process.argv.includes('--execute')

// All 39 current MongoDB collections from prisma/schema.prisma
const COLLECTIONS = [
  'User',
  'Profile',
  'Property',
  'Inquiry',
  'Document',
  'CommissionRecord',
  'GovtServiceRequest',
  'ChatConversation',
  'ChatMessage',
  'SurveyTask',
  'Service',
  'GovtService',
  'Testimonial',
  'BlogPost',
  'HowItWorksStep',
  'AdminTask',
  'Notification',
  'TourBooking',
  'UserActivityLog',
  'Transaction',
  'AgentLead',
  'ContactRequest',
  'Permission',
  'LeadAssignment',
  'AuditLog',
  'FollowUp',
  'SiteSettings',
  'PayoutRequest',
  'PropertyNote',
  'Case',
  'CaseTransfer',
  'CaseActivityLog',
  'OtpVerification',
  'SavedSearch',
  'IdempotencyRecord',
  'OutboxEvent',
  'ActiveCaseKey',
  'SavedProperty',
  'SavedSearchDelivery',
] as const

function getDbName(url: string): string {
  const after = url.split('://')[1] || ''
  return (after.split('?')[0] || '').split('/').pop() || ''
}

const db = new PrismaClient()

async function main() {
  const dbName = getDbName(process.env.DATABASE_URL || '')
  if (!ALLOWED_DBS.has(dbName)) {
    throw new Error(`REFUSED: "${dbName}" is not an allowed non-production database (property_test | property_staging).`)
  }

  console.log(`Target database: ${dbName}`)
  console.log(`Mode: ${isExecute ? 'EXECUTE' : 'DRY-RUN'}`)

  for (const collection of COLLECTIONS) {
    if (!isExecute) {
      const countRes = (await db.$runCommandRaw({ count: collection })) as { n?: number }
      console.log(`  [dry-run] ${collection.padEnd(22)} ${countRes.n ?? 0} records`)
      continue
    }

    // Raw delete keeps collections and indexes intact
    const result = (await db.$runCommandRaw({
      delete: collection,
      deletes: [{ q: {}, limit: 0 }],
    })) as { n?: number; ok: number }

    console.log(`  ✓ ${collection.padEnd(22)} ${result.n ?? 0} deleted`)
  }

  console.log(isExecute ? '\n✅ Database cleared (collections & indexes preserved).' : '\nℹ️ Dry-run complete. Pass --execute to wipe.')
}

main()
  .catch((e) => {
    console.error('❌ Clear failed:', e.message || e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
