import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText } from "lucide-react"

export default async function AnalysesPage() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from("analysis_posts")
    .select("id, title, subtitle, featured, published_at")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })

  const featured = posts?.filter((p) => p.featured) ?? []
  const regular = posts?.filter((p) => !p.featured) ?? []

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <FileText className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Analyses</h1>
          <p className="text-sm text-muted-foreground">
            Diepgaande marktanalyses en inzichten
          </p>
        </div>
      </div>

      {(!posts || posts.length === 0) ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-card">
          <p className="text-muted-foreground">Geen analyses beschikbaar.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured analyses */}
          {featured.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Uitgelicht
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {featured.map((post) => (
                  <Link key={post.id} href={`/analyses/${post.id}`}>
                    <Card className="group h-full border-accent/20 transition-colors hover:bg-card-hover">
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
                      {post.subtitle && (
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-3">
                            {post.subtitle}
                          </p>
                        </CardContent>
                      )}
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Regular analyses */}
          {regular.length > 0 && (
            <section>
              {featured.length > 0 && (
                <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Alle analyses
                </h2>
              )}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {regular.map((post) => (
                  <Link key={post.id} href={`/analyses/${post.id}`}>
                    <Card className="group h-full transition-colors hover:bg-card-hover">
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
                      {post.subtitle && (
                        <CardContent>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {post.subtitle}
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
