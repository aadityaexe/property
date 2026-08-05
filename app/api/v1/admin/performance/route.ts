import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireRole(req, ['admin']);
    if (!isAuthenticated(auth)) return auth;

    // Fetch all users with role 'agent'
    const agents = await prisma.user.findMany({
      where: { role: 'AGENT' as any },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
      }
    });

    // Aggregate performance metrics
    let totalCommission = 0;
    let totalDeals = 0;
    let totalLeads = 0;

    const agentPerformance = await Promise.all(agents.map(async (agent) => {
      const assignedLeadsCount = await prisma.inquiry.count({
        where: { assignedAgentId: agent.id }
      });
      totalLeads += assignedLeadsCount;

      const dealsClosedCount = await prisma.inquiry.count({
        where: { assignedAgentId: agent.id, leadStatus: 'closedWon' }
      });
      totalDeals += dealsClosedCount;

      const siteVisitsCount = await prisma.tourBooking.count({
        where: { property: { ownerId: agent.id } } // Alternatively find tours assigned to agent
      });

      const commissionAgg = await prisma.commissionRecord.aggregate({
        where: { agentId: agent.id, status: 'paid' },
        _sum: { amount: true }
      });
      const pendingCommissionAgg = await prisma.commissionRecord.aggregate({
        where: { agentId: agent.id, status: 'pending' },
        _sum: { amount: true }
      });

      const revenue = commissionAgg._sum.amount || 0;
      const pendingRevenue = pendingCommissionAgg._sum.amount || 0;
      
      totalCommission += revenue;

      return {
        id: agent.id,
        name: `${agent.firstName || ''} ${agent.lastName || ''}`.trim() || agent.email,
        email: agent.email,
        phone: agent.phone || 'N/A',
        leads: assignedLeadsCount,
        deals: dealsClosedCount,
        visits: siteVisitsCount,
        revenue: revenue,
        pendingRevenue: pendingRevenue,
      };
    }));

    // Sort by revenue descending
    agentPerformance.sort((a, b) => b.revenue - a.revenue);

    // Prepare chart data for top 10 agents
    const chartData = agentPerformance.slice(0, 10).map(a => ({
      name: a.name,
      revenue: a.revenue,
      deals: a.deals,
    }));

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalAgents: agents.length,
          totalCommission,
          totalDeals,
          totalLeads,
        },
        agents: agentPerformance,
        chartData
      }
    });
  } catch (error: any) {
    console.error("Performance API Error:", error);
    return NextResponse.json({ success: false, error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : error.message }, { status: 500 });
  }
}
