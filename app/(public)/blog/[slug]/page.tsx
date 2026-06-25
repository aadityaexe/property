import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Calendar, User, ArrowLeft } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/db"
import DOMPurify from 'isomorphic-dompurify'

export const revalidate = 60;

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug },
    include: { author: true }
  });

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:py-12 lg:px-8">
      <div className="mb-6">
        <Link href="/blog" className="inline-block">
          <Button variant="ghost" size="sm" className="mb-4 pl-0 hover:bg-transparent hover:underline text-muted-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Blog
          </Button>
        </Link>
        <div className="mb-4">
          <Badge variant="secondary">{post.category}</Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6 leading-tight">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground border-b border-border pb-6">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {new Date(post.date).toLocaleDateString()}
          </span>
          <span className="flex items-center gap-1">
            <User className="h-4 w-4" />
            {post.author ? `${post.author.firstName || ''} ${post.author.lastName || ''}`.trim() : 'Unknown'}
          </span>
        </div>
      </div>

      {post.imageUrl && (
        <div className="relative w-full h-[300px] sm:h-[400px] rounded-3xl overflow-hidden mb-8 shadow-sm border border-border/40">
          <Image 
            src={post.imageUrl} 
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="prose prose-slate dark:prose-invert max-w-none">
        {post.content ? (
          // Render rich text HTML content from the admin editor safely
          <div 
            className="space-y-4 text-base sm:text-lg leading-relaxed text-foreground/90 break-words"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} 
          />

        ) : (
          <p className="text-muted-foreground italic">No content available.</p>
        )}
      </div>
    </article>
  )
}
