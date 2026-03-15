import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Newspaper } from "lucide-react"

export default async function NewsPage() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from("news_posts")
    .select("id, title, intro, featured, published_at, image_url")
    .eq("status", "published")
    .order("published_at", { ascending: false })

  const featured = posts?.filter((p) => p.featured) ?? []
  const regular = posts?.filter((p) => !p.featured) ?? []

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <Newspaper className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Nieuws</h1>
          <p className="text-sm text-muted-foreground">
            Laatste updates en marktnieuws
          </p>
        </div>
      </div>

      {(!posts || posts.length === 0) ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-card">
          <p className="text-muted-foreground">Geen nieuwsberichten beschikbaar.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured posts — large cards */}
          {featured.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Uitgelicht
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {featured.map((post) => (
                  <Link key={post.id} href={`/news/${post.id}`}>
                    <Card className="group h-full overflow-hidden transition-colors hover:bg-card-hover">
                      {post.image_url && (
                        <div className="aspect-[2/1] overflow-hidden">
                          <img
                            src={post.image_url}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <Badge>Featured</Badge>
                          <span className="text-xs text-muted-foreground">
                            {post.published_at &&
                              new Date(post.published_at).toLocaleDateString("nl-NL", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })}
                          </span>
                        </div>
                        <CardTitle className="text-lg leading-tight">
                          {post.title}
                        </CardTitle>
                      </CardHeader>
                      {post.intro && (
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {post.intro}
                          </p>
                        </CardContent>
                      )}
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Regular posts — compact grid */}
          {regular.length > 0 && (
            <section>
              {featured.length > 0 && (
                <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Alle berichten
                </h2>
              )}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {regular.map((post) => (
                  <Link key={post.id} href={`/news/${post.id}`}>
                    <Card className="group h-full transition-colors hover:bg-card-hover">
                      {post.image_url && (
                        <div className="aspect-video overflow-hidden rounded-t-lg">
                          <img
                            src={post.image_url}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <CardHeader className="pb-2">
                        <span className="text-xs text-muted-foreground">
                          {post.published_at &&
                            new Date(post.published_at).toLocaleDateString("nl-NL", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                        </span>
                        <CardTitle className="text-sm leading-snug">
                          {post.title}
                        </CardTitle>
                      </CardHeader>
                      {post.intro && (
                        <CardContent>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {post.intro}
                          </p>
                        </CardContent>
                      )}
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
