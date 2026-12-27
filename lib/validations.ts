import { z } from 'zod';

export const userLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const userRegistrationSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(10, 'Phone number is required').optional(),
  role: z.enum(['user', 'buyer', 'seller', 'agent', 'surveyor', 'government', 'admin', 'renter']).default('user'),
});

export const propertyCreateSchema = z.object({
  title: z.string().trim().min(5, 'Title is required').max(200),
  description: z.string().trim().max(5000).optional(),
  location: z.string().trim().min(3, 'Location is required').max(300),
  price: z.coerce.number().finite('Price must be finite').min(0, 'Price must be positive'),
  beds: z.coerce.number().int().min(0).default(0),
  baths: z.coerce.number().int().min(0).default(0),
  area: z.coerce.number().finite().min(0).default(0),
  listingType: z.string().trim().min(1, 'Listing type is required'),
  purpose: z.enum(['sale', 'rent', 'lease']).default('sale'),
  features: z.array(z.string()).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  imageUrls: z.array(z.string().url()).optional(),
});

export const caseCreateSchema = z.object({
  title: z.string().min(5, 'Title is required'),
  description: z.string().optional(),
  caseType: z.enum(['PROPERTY_VERIFICATION', 'GOVERNMENT_SERVICES', 'LEGAL_DISPUTE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  propertyId: z.string().optional(),
});
