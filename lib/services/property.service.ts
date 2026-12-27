import db from '@/lib/db';

export interface PropertySearchParams {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  beds?: number;
  baths?: number;
  location?: string;
  purpose?: string;
  status?: string;
  sort?: string;
  minSafety?: number;
  allowUnpublishedStatus?: boolean;
}

export async function getProperties(params: PropertySearchParams) {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize || 12));
  
  const search = params.search || '';
  const type = params.type || '';
  const minPrice = params.minPrice || 0;
  const maxPrice = params.maxPrice || 0;
  const minArea = params.minArea || 0;
  const maxArea = params.maxArea || 0;
  const beds = params.beds || 0;
  const baths = params.baths || 0;
  const location = params.location || '';
  const purpose = params.purpose || '';
  const statusParam = params.status || '';
  const allowUnpublishedStatus = Boolean(params.allowUnpublishedStatus);

  const where: any = {};

  if (allowUnpublishedStatus && statusParam) {
    where.status = { equals: statusParam, mode: 'insensitive' };
  } else {
    // Public queries may only ever return approved or active listings
    where.status = { in: ['approved', 'active'] };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (type) where.listingType = { equals: type, mode: 'insensitive' };
  if (purpose) where.purpose = { equals: purpose, mode: 'insensitive' };
  if (location) where.location = { contains: location, mode: 'insensitive' };
  
  if (minPrice > 0 || maxPrice > 0) {
    where.price = {};
    if (minPrice > 0) (where.price as any).gte = minPrice;
    if (maxPrice > 0) (where.price as any).lte = maxPrice;
  }
  
  if (minArea > 0 || maxArea > 0) {
    where.area = {};
    if (minArea > 0) (where.area as any).gte = minArea;
    if (maxArea > 0) (where.area as any).lte = maxArea;
  }

  if (beds > 0) where.beds = { gte: beds };
  if (baths > 0) where.baths = { gte: baths };
  if (params.minSafety && params.minSafety > 0) {
    where.safetyRating = { gte: params.minSafety };
  }

  let orderBy: any[] = [{ createdAt: 'desc' }, { id: 'desc' }];
  switch (params.sort) {
    case 'price_asc':
      orderBy = [{ price: 'asc' }, { id: 'asc' }];
      break;
    case 'price_desc':
      orderBy = [{ price: 'desc' }, { id: 'desc' }];
      break;
    case 'safety_desc':
      orderBy = [{ safetyRating: 'desc' }, { id: 'desc' }];
      break;
    default:
      orderBy = [{ createdAt: 'desc' }, { id: 'desc' }];
  }

  const [properties, total] = await Promise.all([
    db.property.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy,
      select: {
        id: true,
        title: true,
        location: true,
        price: true,
        status: true,
        beds: true,
        baths: true,
        area: true,
        listingType: true,
        purpose: true,
        imageUrl: true,
        imageUrls: true,
        isVerified: true,
        safetyRating: true,
        createdAt: true,
      },
    }),
    db.property.count({ where }),
  ]);

  return {
    data: properties,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize) || 1,
  };
}
