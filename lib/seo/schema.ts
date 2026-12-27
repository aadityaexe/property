/**
 * JSON-LD Structured Data Generators for SEO
 * Provides schema definitions for Organization, WebSite, RealEstateAgent, Article, and Product/Offer.
 */

/**
 * Safely serializes JSON-LD data for embedding inside a <script> tag,
 * escaping HTML-significant characters and JS line terminators.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function getBaseSchemas(siteUrl = 'https://property-henna.vercel.app', logoUrl?: string | null) {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Bharat Bhoomi Solutions',
    url: siteUrl,
    logo: logoUrl || `${siteUrl}/logo.png`,
    sameAs: [],
    description: 'Trusted platform for verified property listings, real estate verification, and surveying in India.',
  };

  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Bharat Bhoomi Solutions',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/properties?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const agentSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Bharat Bhoomi Solutions',
    image: logoUrl || `${siteUrl}/logo.png`,
    url: siteUrl,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
    priceRange: '₹₹ - ₹₹₹₹',
  };

  return [orgSchema, webSiteSchema, agentSchema];
}

export function getPropertySchema(property: any, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: property.title || 'Verified Property',
    description: property.description ? property.description.slice(0, 300) : `${property.listingType || 'Property'} located in ${property.location || 'India'}`,
    image: property.imageUrl ? [property.imageUrl] : [],
    category: property.listingType || 'Real Estate',
    offers: {
      '@type': 'Offer',
      price: property.price ? String(property.price) : '0',
      priceCurrency: 'INR',
      availability: property.status === 'active' || property.status === 'approved' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url,
    },
  };
}

export function getBlogArticleSchema(post: any, url: string, siteUrl = 'https://property-henna.vercel.app') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    image: post.imageUrl ? [post.imageUrl] : [],
    datePublished: post.date ? new Date(post.date).toISOString() : undefined,
    dateModified: post.updatedAt ? new Date(post.updatedAt).toISOString() : (post.date ? new Date(post.date).toISOString() : undefined),
    author: [{
      '@type': 'Person',
      name: post.author ? `${post.author.firstName || ''} ${post.author.lastName || ''}`.trim() || 'Editor' : 'Editor',
    }],
    publisher: {
      '@type': 'Organization',
      name: 'Bharat Bhoomi Solutions',
      url: siteUrl,
    },
  };
}
