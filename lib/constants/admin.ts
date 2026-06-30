/** Admin dashboard constants. Extracted from admin/page.tsx. */

export const ROLES = ['user', 'agent', 'surveyor', 'government', 'admin', 'renter'] as const;
export const STATUSES = ['active', 'suspended', 'banned'] as const;
export const PROP_STATUSES = ['pending', 'surveyor_assigned', 'admin_review', 'approved', 'rejected', 'sold', 'draft'] as const;
export const LISTING_TYPES = ['villa', 'apartment', 'land', 'commercial', 'duplex'] as const;
export const PURPOSE_TYPES = ['sale', 'rent', 'lease'] as const;
export const PAGE_SIZE = 15;

export const EMPTY_PROP_FORM = {
  title: '', location: '', price: '', listingType: 'apartment', purpose: 'sale',
  area: '', beds: '', baths: '', description: '', imageUrl: '', ownerId: '',
};
