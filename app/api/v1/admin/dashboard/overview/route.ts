import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Fetch Top Level Stats
    const totalLeads = await prisma.inquiry.count();
    const siteVisits = await prisma.tourBooking.count();
    const dealsInProgress = await prisma.inquiry.count({
      where: { leadStatus: { in: ['proposal', 'negotiation'] } }
    });
    // Let's assume closed deals are inquiries with leadStatus 'closedWon' OR actual Transactions. 
    // We'll use Inquiry 'closedWon' for simplicity here.
    const dealsClosed = await prisma.inquiry.count({
      where: { leadStatus: 'closedWon' }
    });
    
    // Revenue - sum of CommissionRecords for this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const revenueThisMonthRaw = await prisma.commissionRecord.aggregate({
      where: { createdAt: { gte: startOfMonth } },
      _sum: { amount: true }
    });
    const revenueThisMonth = revenueThisMonthRaw._sum.amount || 0;

    // 2. Lead Pipeline (Counts by status)
    const pipelineGroups = await prisma.inquiry.groupBy({
      by: ['leadStatus'],
      _count: { _all: true }
    });
    const pipeline = {
      new: 0, contacted: 0, qualified: 0, proposal: 0, negotiation: 0, closedWon: 0, closedLost: 0
    };
    pipelineGroups.forEach(g => {
      if (g.leadStatus in pipeline) {
        pipeline[g.leadStatus as keyof typeof pipeline] = g._count._all;
      }
    });

    // 3. Leads Overview (Recent 5)
    const recentLeads = await prisma.inquiry.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { firstName: true, lastName: true } }, property: { select: { location: true } } }
    });

    // 4. Info Cards
    const totalProperties = await prisma.property.count();
    const activeListings = await prisma.property.count({ where: { status: 'approved' } });
    const pendingVerifications = await prisma.property.count({ where: { isVerified: false } });
    const completedVerifications = await prisma.property.count({ where: { isVerified: true } });
    
    const activeGovt = await prisma.govtServiceRequest.count({ where: { status: 'pending' } });
    const completedGovt = await prisma.govtServiceRequest.count({ where: { status: 'completed' } });
    
    const activeDocs = await prisma.document.count({ where: { status: 'pending' } });
    const completedDocs = await prisma.document.count({ where: { status: 'verified' } });

    // 5. Agent Performance
    // Find top 5 agents with most assigned leads
    const topAgentsRaw = await prisma.inquiry.groupBy({
      by: ['assignedAgentId'],
      _count: { _all: true },
      where: { assignedAgentId: { not: null } },
      orderBy: { _count: { assignedAgentId: 'desc' } },
      take: 5
    });
    
    const agentPerformance = await Promise.all(topAgentsRaw.map(async (a) => {
      const agentUser = await prisma.user.findUnique({
        where: { id: a.assignedAgentId as string },
        select: { firstName: true, lastName: true }
      });
      return {
        name: `${agentUser?.firstName || 'Unknown'} ${agentUser?.lastName || ''}`.trim(),
        leads: a._count._all,
        visits: await prisma.tourBooking.count({ where: { property: { ownerId: a.assignedAgentId! } } }),
        deals: await prisma.inquiry.count({ where: { assignedAgentId: a.assignedAgentId, leadStatus: 'closedWon' } }),
        rev: await prisma.commissionRecord.aggregate({
          where: { agentId: a.assignedAgentId! },
          _sum: { amount: true }
        }).then(res => res._sum.amount || 0)
      };
    }));

    // 6. Right Column Feeds
    const notifications = await prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' }
    });

    const todaysTasks = await prisma.surveyTask.findMany({
      take: 5,
      where: { status: 'assigned' },
      orderBy: { priority: 'desc' }
    });

    const recentActivities = await prisma.userActivityLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { firstName: true } } }
    });

    const upcomingVisits = await prisma.tourBooking.findMany({
      take: 4,
      where: { status: 'confirmed' },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { firstName: true, lastName: true } }, property: { select: { location: true } } }
    });

    return NextResponse.json({
      success: true,
      data: {
        stats: { totalLeads, siteVisits, dealsInProgress, dealsClosed, revenueThisMonth },
        pipeline,
        recentLeads: recentLeads.map(l => ({
          name: `${l.user?.firstName || ''} ${l.user?.lastName || ''}`.trim() || 'Unknown',
          loc: l.property?.location || 'Unknown',
          status: l.leadStatus
        })),
        infoCards: {
          properties: { total: totalProperties, active: activeListings },
          verification: { pending: pendingVerifications, completed: completedVerifications },
          govt: { active: activeGovt, completed: completedGovt },
          docs: { active: activeDocs, completed: completedDocs }
        },
        agentPerformance,
        notifications,
        todaysTasks,
        upcomingVisits: upcomingVisits.map(v => ({
          time: v.time || 'TBD',
          date: v.date || 'TBD',
          name: `${v.user?.firstName || ''} ${v.user?.lastName || ''}`.trim() || 'Unknown',
          loc: v.property?.location || 'Unknown'
        })),
        recentActivities: recentActivities.map(a => ({
          text: `${a.user?.firstName || 'System'} ${a.action}`,
          time: a.createdAt.toISOString()
        }))
      }
    });
  } catch (error: any) {
    console.error("Overview API Error:", error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
