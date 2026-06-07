import Link from "next/link"
import { Calendar, User, ArrowRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { db } from "@/lib/db"

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
  const blogPosts = await db.blogPost.findMany({
    include: { author: true },
    orderBy: { date: 'desc' }
  });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:px-8">
      <div className="mb-8 sm:mb-12">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Blog</h1>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">Insights, guides, and updates from the Bharat Bhoomi team</p>
      </div>

      <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {blogPosts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="group h-full">
            <Card className="h-full overflow-hidden transition-all duration-300 rounded-2xl border-border/60 shadow-sm hover:shadow-lg bg-white">
              {post.imageUrl ? (
                <div className="h-48 bg-secondary relative overflow-hidden rounded-t-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
              ) : (
                <div className="h-48 bg-secondary flex items-center justify-center rounded-t-2xl">
                  <span className="text-muted-foreground/50 font-medium tracking-wider uppercase text-sm">Bharat Bhoomi</span>
                </div>
              )}
              <CardContent className="p-5">
                <Badge variant="secondary" className="mb-2">{post.category}</Badge>
                <h2 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">{post.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-3">{post.excerpt}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(post.date).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><User className="h-3 w-3" />{post.author ? `${post.author.firstName || ''} ${post.author.lastName || ''}`.trim() : 'Unknown'}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary group-hover:underline">
                    Read <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
