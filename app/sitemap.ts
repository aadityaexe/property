import { MetadataRoute } from 'next';
import db from '@/lib/db';
import { generatePropertySlug } from '@/lib/utils';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://property-henna.vercel.app';
  const now = new Date();

  // Static core routes
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/properties`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/rent`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/careers`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/review`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${siteUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/refund`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  let propertyRoutes: MetadataRoute.Sitemap = [];
  let blogRoutes: MetadataRoute.Sitemap = [];

  try {
    const properties = await db.property.findMany({
      where: { status: { in: ['approved', 'active'] } },
      select: { id: true, title: true, updatedAt: true },
      take: 2000,
      orderBy: { updatedAt: 'desc' },
    });

    propertyRoutes = properties.map((prop) => ({
      url: `${siteUrl}/properties/${generatePropertySlug(prop)}`,
      lastModified: prop.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));
  } catch (error) {
    console.error('Sitemap properties error:', error);
  }

  try {
    const posts = await db.blogPost.findMany({
      select: { slug: true, updatedAt: true, date: true },
      take: 1000,
      orderBy: { date: 'desc' },
    });

    blogRoutes = posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt || post.date || now,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));
  } catch (error) {
    console.error('Sitemap blog error:', error);
  }

  return [...staticRoutes, ...propertyRoutes, ...blogRoutes];
}
