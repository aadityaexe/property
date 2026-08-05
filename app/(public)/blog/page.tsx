import Link from "next/link"
import Image from "next/image"
import { Calendar, User, ArrowRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { db } from "@/lib/db"

export const revalidate = 60;

export default async function BlogPage() {
  let blogPosts: any[] = [];
  try {
    blogPosts = await db.blogPost.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        imageUrl: true,
        date: true,
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          }
        }
      },
      orderBy: { date: 'desc' }
    });
  } catch (e) {
    console.error('Error loading blog posts for static page:', e);
  }
  return (
    <>
      <section className="relative py-16 sm:py-24 overflow-hidden bg-primary/5">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0050350a_1px,transparent_1px),linear-gradient(to_bottom,#0050350a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
        <div className="mx-auto max-w-7xl px-4 lg:px-8 relative z-10 text-center">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight mb-4">Our Blog</h1>
            <p className="text-base sm:text-lg text-muted-foreground font-medium">Insights, guides, and updates from the Bharat Bhoomi team</p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-background">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          {blogPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <span className="text-3xl">📰</span>
              </div>
              <h2 className="text-xl font-bold text-foreground">No articles yet</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Our team is working on insightful content about property verification, land records, and Jharkhand real estate. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="group h-full outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl">
                  <Card className="h-full overflow-hidden transition-all duration-300 rounded-xl border border-border shadow-sm hover:shadow-md bg-background hover:-translate-y-1 flex flex-col">
                    {post.imageUrl ? (
                      <div className="h-56 bg-secondary relative overflow-hidden">
                        <Image src={post.imageUrl} alt={post.title} fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60"></div>
                      </div>
                    ) : (
                      <div className="h-56 bg-primary/5 flex items-center justify-center">
                        <span className="text-primary/40 font-bold tracking-widest uppercase text-sm">Bharat Bhoomi</span>
                      </div>
                    )}
                    <CardContent className="p-6 flex flex-col flex-1">
                      <Badge variant="secondary" className="mb-4 self-start bg-primary/10 text-primary hover:bg-primary/20 border-none font-bold uppercase tracking-wider text-[10px] px-2.5 py-0.5">{post.category}</Badge>
                      <h2 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-2 mb-3">{post.title}</h2>
                      <p className="text-sm leading-relaxed text-muted-foreground font-medium line-clamp-3 mb-6">{post.excerpt}</p>
                      
                      <div className="mt-auto pt-4 flex flex-col gap-4 border-t border-border/80">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                            <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{new Date(post.date).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5" />{post.author ? `${post.author.firstName || ''} ${post.author.lastName || ''}`.trim() : 'Unknown'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm font-bold text-primary group-hover:translate-x-1 transition-transform duration-300">
                          Read Article <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
