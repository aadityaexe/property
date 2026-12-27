import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Calendar, User, ArrowLeft, Clock, Twitter, Linkedin, Facebook } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/db"
import sanitizeHtml from 'sanitize-html'
import type { Metadata } from "next"
import { getBlogArticleSchema, safeJsonLd } from "@/lib/seo/schema"

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post) {
    return {
      title: "Blog Post Not Found | Bharat Bhoomi",
      description: "This blog article could not be found.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app";
  const rawDescription = post.content ? sanitizeHtml(post.content, { allowedTags: [], allowedAttributes: {} }).slice(0, 160) : "Read our latest real estate insights and market analysis.";

  return {
    title: `${post.title} | Bharat Bhoomi Insights`,
    description: rawDescription,
    openGraph: {
      title: post.title,
      description: rawDescription,
      url: `${siteUrl}/blog/${post.slug}`,
      type: "article",
      publishedTime: post.date ? new Date(post.date).toISOString() : undefined,
      modifiedTime: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
      authors: post.author ? [`${post.author.firstName || ''} ${post.author.lastName || ''}`.trim()] : [],
      images: post.imageUrl ? [{ url: post.imageUrl, alt: post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: rawDescription,
      images: post.imageUrl ? [post.imageUrl] : [],
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug },
    include: { author: true }
  });

  if (!post) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://property-henna.vercel.app";
  const schema = getBlogArticleSchema(post, `${siteUrl}/blog/${post.slug}`, siteUrl);
  
  const fullUrl = `${siteUrl}/blog/${post.slug}`;
  const encodedUrl = encodeURIComponent(fullUrl);
  const encodedTitle = encodeURIComponent(post.title);
  
  const twitterShareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
  const linkedinShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

  return (
    <article className="min-h-screen bg-muted/30 pb-20 pt-28 sm:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      
      {/* Hero Section */}
      <div className="mx-auto max-w-4xl px-4 lg:px-8 mb-10">
        <div className="mb-8">
          <Link href="/blog" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-primary transition-colors bg-background px-4 py-2 rounded-full border border-border/50 shadow-sm hover:shadow-md">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to all articles
          </Link>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1.5 text-xs font-bold uppercase tracking-widest shadow-none">
            {post.category}
          </Badge>
          <div className="flex items-center text-sm font-medium text-muted-foreground bg-background px-3 py-1.5 rounded-full border border-border/50">
            <Clock className="mr-1.5 h-4 w-4 text-primary" /> 
            <span>{Math.max(1, Math.ceil((post.content?.length || 0) / 1000))} min read</span>
          </div>
        </div>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground mb-8 leading-[1.15] tracking-tight drop-shadow-sm">
          {post.title}
        </h1>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6 border-y border-border/60 bg-background/50 rounded-2xl px-6 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-md">
              {post.author?.firstName?.charAt(0) || <User className="h-6 w-6" />}
            </div>
            <div>
              <p className="font-bold text-foreground text-lg">
                {post.author ? `${post.author.firstName || ''} ${post.author.lastName || ''}`.trim() : 'Bharat Bhoomi Team'}
              </p>
              <div className="flex items-center text-sm font-medium text-muted-foreground mt-0.5">
                <Calendar className="mr-1.5 h-4 w-4" />
                {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-foreground uppercase tracking-widest mr-1">Share</span>
            <a href={twitterShareUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-background border-border hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all">
                <Twitter className="h-4 w-4" />
              </Button>
            </a>
            <a href={linkedinShareUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-background border-border hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all">
                <Linkedin className="h-4 w-4" />
              </Button>
            </a>
            <a href={facebookShareUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full bg-background border-border hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all">
                <Facebook className="h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </div>

      {post.imageUrl && (
        <div className="mx-auto max-w-5xl px-4 lg:px-8 mb-16">
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-[2rem] overflow-hidden shadow-2xl border border-border/40 group bg-muted">
            <Image 
              src={post.imageUrl} 
              alt={post.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
        </div>
      )}

      {/* Content Section */}
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <div className="rounded-[2rem] bg-background p-8 sm:p-12 shadow-xl border border-border/50 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold uppercase tracking-widest py-1.5 px-4 rounded-full shadow-md">
            Article
          </div>
          <div className="prose prose-lg prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary/80 prose-img:rounded-2xl prose-img:shadow-lg prose-p:leading-relaxed">
            {post.content ? (
              <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Content Unavailable</h3>
                <p className="text-muted-foreground italic">Detailed content for this article is currently being updated. Please check back later.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
