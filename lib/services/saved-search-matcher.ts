import db from '@/lib/db';
import { notifyUser } from '@/lib/notifications/dispatch';
import { formatINR } from '@/lib/utils';

export interface SearchCriteria {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  listingType?: string;
  purpose?: string;
  beds?: number;
  minTrustScore?: number;
}

/**
 * Evaluates all active user saved searches against a newly approved or published property.
 * Dispatches a 'SAVED_SEARCH_MATCH' transactional notification (email + in-app) when criteria match.
 */
export async function evaluateSavedSearches(propertyId: string) {
  try {
    const property = await db.property.findUnique({
      where: { id: propertyId }
    });

    if (!property || (property.status !== 'approved' && property.status !== 'active')) {
      return;
    }

    // Fetch active saved searches from users (excluding the owner of the property)
    const activeSearches = await db.savedSearch.findMany({
      where: {
        alertEnabled: true,
        userId: { not: property.ownerId }
      },
    });

    const matchedSearchIds: string[] = [];

    for (const search of activeSearches) {
      try {
        const criteria: SearchCriteria = JSON.parse(search.criteria || '{}');
        if (matchesCriteria(property, criteria)) {
          matchedSearchIds.push(search.id);

          await notifyUser(search.userId, 'SAVED_SEARCH_MATCH', {
            propertyTitle: property.title || 'Verified Listing',
            location: property.location || 'India',
            price: typeof property.price === 'number' ? formatINR(property.price) : String(property.price || 'Contact for price'),
            propertyId: property.id,
          });
        }
      } catch (e) {
        console.error(`Failed to evaluate saved search ${search.id} against property ${property.id}:`, e);
      }
    }

    if (matchedSearchIds.length > 0) {
      await db.savedSearch.updateMany({
        where: { id: { in: matchedSearchIds } },
        data: { lastNotifiedAt: new Date() }
      });
    }
  } catch (err) {
    console.error('Error during saved searches evaluation:', err);
  }
}

function matchesCriteria(property: any, criteria: SearchCriteria): boolean {
  if (criteria.location && criteria.location.trim() !== '') {
    const propLoc = (property.location || '').toLowerCase();
    const searchLoc = criteria.location.trim().toLowerCase();
    if (!propLoc.includes(searchLoc) && !searchLoc.includes(propLoc)) {
      return false;
    }
  }

  if (typeof criteria.minPrice === 'number' && typeof property.price === 'number' && property.price < criteria.minPrice) {
    return false;
  }
  if (typeof criteria.maxPrice === 'number' && typeof property.price === 'number' && property.price > criteria.maxPrice) {
    return false;
  }

  if (criteria.listingType && criteria.listingType.trim() !== '') {
    if ((property.listingType || '').toLowerCase() !== criteria.listingType.trim().toLowerCase()) {
      return false;
    }
  }

  if (criteria.purpose && criteria.purpose.trim() !== '') {
    if ((property.purpose || '').toLowerCase() !== criteria.purpose.trim().toLowerCase()) {
      return false;
    }
  }

  if (typeof criteria.beds === 'number' && criteria.beds > 0) {
    if ((property.beds || 0) < criteria.beds) {
      return false;
    }
  }

  if (typeof criteria.minTrustScore === 'number' && criteria.minTrustScore > 0) {
    if ((property.trustScore || 0) < criteria.minTrustScore) {
      return false;
    }
  }

  return true;
}
