import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin', 'team']);
    if (!isAuthenticated(auth)) return auth;
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'this-month';
    const customStart = searchParams.get('start');
    const customEnd = searchParams.get('end');
    
    // Determine date range
    const now = new Date();
    let startDate: Date | undefined;
    let prevStartDate: Date | undefined;
    let prevEndDate: Date | undefined;
    let trendLabel = 'vs previous';
    
    if (customStart && customEnd) {
      startDate = new Date(customStart);
      const end = new Date(customEnd);
      end.setHours(23, 59, 59, 999);
      
      const diff = end.getTime() - startDate.getTime();
      prevStartDate = new Date(startDate.getTime() - diff);
      prevEndDate = new Date(startDate);
      trendLabel = 'vs previous period';
    } else if (period === 'today') {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      prevStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      prevEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      trendLabel = 'vs yesterday';
    } else if (period === 'this-week') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 7);
      prevEndDate = new Date(startDate);
      trendLabel = 'vs last week';
    } else if (period === 'this-month') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      prevEndDate = new Date(now.getFullYear(), now.getMonth(), 1);
      trendLabel = 'vs last month';
    } // 'all' means undefined start date
    
    const dateFilter = startDate ? { createdAt: { gte: startDate } } : {};
    const prevDateFilter = prevStartDate ? { createdAt: { gte: prevStartDate, lt: prevEndDate } } : { createdAt: { lt: new Date(0) } };

    // 1. Fetch Top Level Stats with dateFilter
    const totalLeads = await prisma.inquiry.count({ where: dateFilter });
    const siteVisits = await prisma.tourBooking.count({ where: dateFilter });
    const dealsInProgress = await prisma.inquiry.count({
      where: { ...dateFilter, leadStatus: { in: ['proposal', 'proposal_sent', 'negotiation'] } }
    });
    
    const dealsClosed = await prisma.inquiry.count({
      where: { ...dateFilter, leadStatus: { in: ['closedWon', 'closed'] } }
    });
    
    const revenueRaw = await prisma.commissionRecord.aggregate({
      where: dateFilter,
      _sum: { amount: true }
    });
    const revenueThisPeriod = revenueRaw._sum.amount || 0;

    // Previous period stats
    const prevTotalLeads = await prisma.inquiry.count({ where: prevDateFilter });
    const prevSiteVisits = await prisma.tourBooking.count({ where: prevDateFilter });
    const prevDealsInProgress = await prisma.inquiry.count({
      where: { ...prevDateFilter, leadStatus: { in: ['proposal', 'proposal_sent', 'negotiation'] } }
    });
    const prevDealsClosed = await prisma.inquiry.count({
      where: { ...prevDateFilter, leadStatus: { in: ['closedWon', 'closed'] } }
    });
    const prevRevenueRaw = await prisma.commissionRecord.aggregate({
      where: prevDateFilter,
      _sum: { amount: true }
    });
    const prevRevenue = prevRevenueRaw._sum.amount || 0;

    const calcTrend = (current: number, previous: number) => {
      if (previous === 0) return { value: current > 0 ? 100 : 0, isPositive: current >= 0, label: trendLabel };
      const percent = ((current - previous) / previous) * 100;
      return { value: Math.round(Math.abs(percent)), isPositive: percent >= 0, label: trendLabel };
    };

    const statsData = {
      totalLeads: { value: totalLeads, trend: calcTrend(totalLeads, prevTotalLeads) },
      siteVisits: { value: siteVisits, trend: calcTrend(siteVisits, prevSiteVisits) },
      dealsInProgress: { value: dealsInProgress, trend: calcTrend(dealsInProgress, prevDealsInProgress) },
      dealsClosed: { value: dealsClosed, trend: calcTrend(dealsClosed, prevDealsClosed) },
      revenueThisMonth: { value: revenueThisPeriod, trend: calcTrend(revenueThisPeriod, prevRevenue) }
    };

    // Generate real Revenue Chart Data (last 30 days or based on period)
    const recentCommissions = await prisma.commissionRecord.findMany({
      where: dateFilter,
      select: { amount: true, createdAt: true },
      orderBy: { createdAt: 'asc' }
    });
    
    // Group commissions by day (1, 5, 10, etc for Recharts or just every active day)
    // For a cleaner chart, we'll group by DD format
    const revenueMap = new Map<string, { revenue: number, deals: number }>();
    recentCommissions.forEach(record => {
      const day = record.createdAt.getDate().toString();
      const existing = revenueMap.get(day) || { revenue: 0, deals: 0 };
      revenueMap.set(day, {
        revenue: existing.revenue + (record.amount || 0),
        deals: existing.deals + 1
      });
    });
    
    // Build array and scale revenue to "Lakhs" (L) for the chart if it's large
    const revenueData = Array.from(revenueMap.entries()).map(([date, data]) => ({
      date,
      revenue: data.revenue > 0 ? Number((data.revenue / 100000).toFixed(2)) : 0, // In Lakhs
      deals: data.deals
    }));
    
    // If empty, provide a flatline so the chart doesn't break
    if (revenueData.length === 0) {
      revenueData.push({ date: now.getDate().toString(), revenue: 0, deals: 0 });
    }

    // 2. Lead Pipeline (Counts by status)
    const pipelineGroups = await prisma.inquiry.groupBy({
      by: ['leadStatus'],
      _count: { _all: true },
      where: dateFilter
    });
    const pipeline: Record<string, number> = {};
    pipelineGroups.forEach(g => {
      let status = g.leadStatus || 'new';
      // Map old legacy statuses to new unified statuses
      if (status === 'proposal') status = 'proposal_sent';
      if (status === 'closedWon') status = 'closed';
      if (status === 'closedLost') status = 'rejected';
      
      pipeline[status] = (pipeline[status] || 0) + g._count._all;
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
    const topAgentsRaw = await prisma.inquiry.groupBy({
      by: ['assignedAgentId'],
      _count: { _all: true },
      where: { assignedAgentId: { not: null }, ...dateFilter },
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
        visits: await prisma.tourBooking.count({ where: { property: { ownerId: a.assignedAgentId! }, ...dateFilter } }),
        deals: await prisma.inquiry.count({ where: { assignedAgentId: a.assignedAgentId, leadStatus: 'closedWon', ...dateFilter } }),
        rev: await prisma.commissionRecord.aggregate({
          where: { agentId: a.assignedAgentId!, ...dateFilter },
          _sum: { amount: true }
        }).then(res => res._sum.amount || 0)
      };
    }));

    // 6. Right Column Feeds
    const notifications = await prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' }
    });

    const todaysTasks = await prisma.adminTask.findMany({
      take: 5,
      where: { status: 'pending' },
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
        stats: statsData,
        revenueData,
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
