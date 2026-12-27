import { parsePropertyFeatures } from '@/lib/property-features';
import { propertyCreateSchema } from '@/lib/validations';

describe('I18: Unified property schema and features parser', () => {
  test('parses JSON array, array, and comma-separated legacy features', () => {
    expect(parsePropertyFeatures('["Parking","Lift"]')).toEqual(['Parking', 'Lift']);
    expect(parsePropertyFeatures('Parking, Lift, Security')).toEqual(['Parking', 'Lift', 'Security']);
    expect(parsePropertyFeatures(['Garden', ' '])).toEqual(['Garden']);
    expect(parsePropertyFeatures(null)).toEqual([]);
  });

  test('propertyCreateSchema accepts physical listingType and sale/rent/lease purpose', () => {
    const parsed = propertyCreateSchema.safeParse({
      title: 'Modern Villa',
      location: 'Jaipur',
      price: '5500000',
      beds: 3,
      baths: 2,
      area: 1800,
      listingType: 'villa',
      purpose: 'sale',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.price).toBe(5500000);
  });
});
