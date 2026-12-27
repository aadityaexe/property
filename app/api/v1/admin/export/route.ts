import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireRole, isAuthenticated } from '@/lib/api-auth';
import { logAction } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const auth = await requireRole(req, ['admin']);
  if (!isAuthenticated(auth)) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const type = (searchParams.get('type') || 'properties').toLowerCase();
    const format = (searchParams.get('format') || 'csv').toLowerCase();
    const status = searchParams.get('status');
    const fromDate = searchParams.get('fromDate');
    const toDate = searchParams.get('toDate');

    // Build common createdAt date filter if provided
    const dateFilter: any = {};
    if (fromDate || toDate) {
      dateFilter.createdAt = {};
      if (fromDate) dateFilter.createdAt.gte = new Date(fromDate);
      if (toDate) dateFilter.createdAt.lte = new Date(toDate);
    }

    const BATCH_SIZE = 500;
    async function fetchAllCursor<T extends { id: string }>(
      fetchPage: (cursorId: string | null) => Promise<T[]>
    ): Promise<T[]> {
      const all: T[] = [];
      let cursorId: string | null = null;
      while (true) {
        const batch = await fetchPage(cursorId);
        if (batch.length === 0) break;
        all.push(...batch);
        if (batch.length < BATCH_SIZE) break;
        cursorId = batch[batch.length - 1].id;
      }
      return all;
    }

    let records: Record<string, any>[] = [];
    const filename = `bharat-bhoomi-${type}-${new Date().toISOString().split('T')[0]}`;

    switch (type) {
      case 'properties': {
        const where: any = { ...dateFilter };
        if (status) where.status = status;
        const raw = await fetchAllCursor((cursorId) =>
          db.property.findMany({
            where,
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            include: { owner: { select: { email: true, firstName: true, lastName: true } } },
          })
        );
        records = raw.map(p => ({
          ID: p.id,
          Title: p.title,
          Location: p.location,
          Price: p.price,
          ListingType: p.listingType,
          Purpose: p.purpose,
          Beds: p.beds,
          Baths: p.baths,
          AreaSqFt: p.area,
          Status: p.status,
          OwnerEmail: p.owner?.email || 'N/A',
          OwnerName: `${p.owner?.firstName || ''} ${p.owner?.lastName || ''}`.trim() || 'N/A',
          CreatedAt: p.createdAt ? new Date(p.createdAt).toISOString() : '',
        }));
        break;
      }
      case 'users': {
        const where: any = { ...dateFilter };
        if (status) where.status = status;
        const raw = await fetchAllCursor((cursorId) =>
          db.user.findMany({
            where,
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
              phone: true,
              status: true,
              createdAt: true,
            },
          })
        );
        records = raw.map(u => ({
          ID: u.id,
          Email: u.email,
          FirstName: u.firstName,
          LastName: u.lastName,
          Role: u.role,
          Phone: u.phone || '',
          Status: u.status || '',
          CreatedAt: u.createdAt ? new Date(u.createdAt).toISOString() : '',
        }));
        break;
      }
      case 'leads': {
        const where: any = { ...dateFilter };
        if (status) where.status = status;
        const raw = await fetchAllCursor((cursorId) =>
          db.inquiry.findMany({
            where,
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            include: {
              user: { select: { email: true, firstName: true, lastName: true, phone: true } },
              property: { select: { title: true } },
            },
          })
        );
        records = raw.map(i => ({
          ID: i.id,
          PropertyTitle: i.property?.title || 'General Inquiry',
          InquirerName: `${i.user?.firstName || ''} ${i.user?.lastName || ''}`.trim() || 'Anonymous',
          InquirerEmail: i.user?.email || '',
          InquirerPhone: i.user?.phone || '',
          Notes: i.notes || '',
          Status: i.status || 'new',
          CreatedAt: i.createdAt ? new Date(i.createdAt).toISOString() : '',
        }));
        break;
      }
      case 'tours': {
        const where: any = { ...dateFilter };
        if (status) where.status = status;
        const raw = await fetchAllCursor((cursorId) =>
          db.tourBooking.findMany({
            where,
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            include: {
              user: { select: { email: true, firstName: true, lastName: true } },
              property: { select: { title: true } },
            },
          })
        );
        records = raw.map(t => ({
          ID: t.id,
          PropertyTitle: t.property?.title || 'N/A',
          BookerEmail: t.user?.email || '',
          BookerName: `${t.user?.firstName || ''} ${t.user?.lastName || ''}`.trim(),
          ScheduledDate: t.date,
          ScheduledTime: t.time,
          Status: t.status,
          Notes: t.notes || '',
          CreatedAt: t.createdAt ? new Date(t.createdAt).toISOString() : '',
        }));
        break;
      }
      case 'transactions': {
        const where: any = { ...dateFilter };
        if (status) where.status = status;
        const raw = await fetchAllCursor((cursorId) =>
          db.transaction.findMany({
            where,
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            include: { user: { select: { email: true, firstName: true, lastName: true } } },
          })
        );
        records = raw.map(tx => ({
          ID: tx.id,
          UserEmail: tx.user?.email || 'N/A',
          UserName: `${tx.user?.firstName || ''} ${tx.user?.lastName || ''}`.trim(),
          Amount: tx.amount,
          Type: tx.type,
          PaymentMethod: tx.method,
          Status: tx.status,
          CreatedAt: tx.createdAt ? new Date(tx.createdAt).toISOString() : '',
        }));
        break;
      }
      case 'audit-logs': {
        const raw = await fetchAllCursor((cursorId) =>
          db.auditLog.findMany({
            where: { ...dateFilter },
            take: BATCH_SIZE,
            ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
            orderBy: { id: 'asc' },
            include: { user: { select: { email: true } } }
          })
        );
        records = raw.map(a => ({
          ID: a.id,
          UserEmail: a.user?.email || 'System / Anonymous',
          Action: a.action,
          EntityType: a.entityType,
          EntityID: a.entityId || '',
          IPAddress: a.ipAddress || '',
          CreatedAt: a.createdAt ? new Date(a.createdAt).toISOString() : '',
        }));
        break;
      }
      default:
        return NextResponse.json({ success: false, message: `Unsupported export type: ${type}. Must be properties, users, leads, tours, transactions, or audit-logs.` }, { status: 400 });
    }

    // Record this admin data export event in the audit log
    await logAction({
      userId: auth.user.userId,
      action: 'admin.export',
      entityType: 'system',
      details: { type, format, recordCount: records.length, statusFilter: status || 'all' }
    });

    if (format === 'json') {
      return new NextResponse(JSON.stringify({ success: true, count: records.length, data: records }, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}.json"`,
        },
      });
    }

    // Convert records to CSV format
    if (records.length === 0) {
      return new NextResponse('No data found for requested filters.', {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}.csv"`,
        },
      });
    }

    const headers = Object.keys(records[0]);
    const csvRows = [headers.join(',')];

    for (const row of records) {
      const values = headers.map(header => {
        const val = row[header];
        if (val === null || val === undefined) return '""';
        let stringVal = String(val);
        // Formula-injection defense: neutralise cells starting with spreadsheet formula triggers
        if (/^[=+\-@\t\r]/.test(stringVal)) {
          stringVal = `'${stringVal}`;
        }
        // Escape double quotes and enclose in double quotes if it contains comma, double quote or newline
        if (stringVal.includes(',') || stringVal.includes('"') || stringVal.includes('\n') || stringVal.includes('\r')) {
          return `"${stringVal.replace(/"/g, '""')}"`;
        }
        return stringVal;
      });
      csvRows.push(values.join(','));
    }

    const csvContent = csvRows.join('\r\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}.csv"`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error: any) {
    console.error('Error generating export:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error during export' }, { status: 500 });
  }
}
