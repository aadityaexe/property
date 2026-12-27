import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin', 'team']);
  if (!isAuthenticated(auth)) return auth;

  const [
    totalUsers,
    activeListings,
    pendingProperties,
    soldProperties,
    suspendedProperties,
    totalPropertiesCount,
    totalValueResult,
    totalDocuments,
    pendingDocuments,
    commissions,
    totalInquiries,
    newInquiries,
    totalTours,
    pendingTours,
    allUsers,
    allProperties,
    pendingPropertiesList,
  ] = await Promise.all([
    db.user.count(),
    db.property.count({ where: { status: 'approved' } }),
    db.property.count({ where: { status: 'pending' } }),
    db.property.count({ where: { status: 'sold' } }),
    db.property.count({ where: { status: 'suspended' } }),
    db.property.count(),
    db.property.aggregate({ _sum: { price: true } }),
    db.document.count(),
    db.document.count({ where: { status: 'pending' } }),
    db.commissionRecord.findMany({ select: { amount: true, status: true } }),
    db.inquiry.count(),
    db.inquiry.count({ where: { status: 'new' } }),
    db.tourBooking.count(),
    db.tourBooking.count({ where: { status: 'pending' } }),
    db.user.findMany({ select: { role: true, createdAt: true } }),
    db.property.findMany({ select: { listingType: true, createdAt: true } }),
    db.property.findMany({ 
      where: { status: 'pending' }, 
      take: 5, 
      orderBy: { createdAt: 'desc' },
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, role: true } },
        surveyTasks: true,
        documents: true,
      },
    }),
  ]);

  const pendingCommissions = commissions
    .filter((c) => c.status !== 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

  // Group roles
  const roleCounts: Record<string, number> = {};
  for (const u of allUsers) {
    const role = u.role || 'user';
    roleCounts[role] = (roleCounts[role] || 0) + 1;
  }
  const userRoleData = Object.entries(roleCounts).map(([name, value], i) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    color: ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#14b8a6'][i % 6]
  }));

  // Group property types
  const typeCounts: Record<string, number> = {};
  for (const p of allProperties) {
    const t = p.listingType || 'apartment';
    typeCounts[t] = (typeCounts[t] || 0) + 1;
  }
  const propertyTypeData = Object.entries(typeCounts).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count
  }));

  // Group growth by month (last 6 months)
  const growthData = [];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mName = monthNames[d.getMonth()];
    const y = d.getFullYear();
    const m = d.getMonth();
    
    let uCount = 0;
    for (const u of allUsers) {
      const ud = new Date(u.createdAt);
      if (ud.getFullYear() === y && ud.getMonth() === m) uCount++;
    }
    
    let pCount = 0;
    for (const p of allProperties) {
      const pd = new Date(p.createdAt);
      if (pd.getFullYear() === y && pd.getMonth() === m) pCount++;
    }
    
    growthData.push({ month: mName, users: uCount, listings: pCount });
  }

  let cumulativeUsers = 0;
  let cumulativeListings = 0;
  for (let i = 0; i < growthData.length; i++) {
    cumulativeUsers += growthData[i].users;
    cumulativeListings += growthData[i].listings;
    growthData[i].users = cumulativeUsers;
    growthData[i].listings = cumulativeListings;
  }

  // Calculate Trends for Properties Tab (vs last 30 days)
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  
  const [
    addedTotalThisMonth,
    addedActiveThisMonth,
    addedPendingThisMonth,
    addedSoldThisMonth,
    addedSuspendedThisMonth,
    valueAddedThisMonthResult
  ] = await Promise.all([
    db.property.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    db.property.count({ where: { status: 'approved', createdAt: { gte: thirtyDaysAgo } } }),
    db.property.count({ where: { status: 'pending', createdAt: { gte: thirtyDaysAgo } } }),
    db.property.count({ where: { status: 'sold', createdAt: { gte: thirtyDaysAgo } } }),
    db.property.count({ where: { status: 'suspended', createdAt: { gte: thirtyDaysAgo } } }),
    db.property.aggregate({ where: { createdAt: { gte: thirtyDaysAgo } }, _sum: { price: true } }),
  ]);

  const valueAddedThisMonth = valueAddedThisMonthResult._sum.price || 0;
  const totalValueNum = totalValueResult._sum.price || 0;

  const calculateTrend = (current: number, addedThisMonth: number) => {
    const lastMonthTotal = current - addedThisMonth;
    if (lastMonthTotal === 0) return addedThisMonth > 0 ? 100 : 0;
    return Math.round((addedThisMonth / lastMonthTotal) * 100);
  };

  const trends = {
    totalProperties: calculateTrend(totalPropertiesCount, addedTotalThisMonth),
    activeListings: calculateTrend(activeListings, addedActiveThisMonth),
    pendingProperties: calculateTrend(pendingProperties, addedPendingThisMonth),
    soldProperties: calculateTrend(soldProperties, addedSoldThisMonth),
    suspendedProperties: calculateTrend(suspendedProperties, addedSuspendedThisMonth),
    totalValue: calculateTrend(totalValueNum, valueAddedThisMonth)
  };

  return NextResponse.json({
    success: true,
    data: {
      totalUsers,
      activeListings,
      pendingProperties,
      soldProperties,
      suspendedProperties,
      totalPropertiesCount,
      totalValue: totalValueNum,
      totalDocuments,
      pendingDocuments,
      pendingCommissions,
      totalInquiries,
      newInquiries,
      totalTours,
      pendingTours,
      userRoleData,
      propertyTypeData,
      growthData,
      pendingPropertiesList,
      trends, // Provide real trends for the frontend
    },
  });
}
