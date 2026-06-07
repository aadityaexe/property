const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const posts = await prisma.blogPost.findMany();
  console.log('Posts:', posts.map(p => ({ title: p.title, slug: p.slug })));

  // Auto-fix any slugs with spaces
  for (const p of posts) {
    if (p.slug.includes(' ')) {
      const fixedSlug = p.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      await prisma.blogPost.update({
        where: { id: p.id },
        data: { slug: fixedSlug }
      });
      console.log('Fixed slug for:', p.title, 'to', fixedSlug);
    }
  }
}

main().finally(() => prisma.$disconnect());
