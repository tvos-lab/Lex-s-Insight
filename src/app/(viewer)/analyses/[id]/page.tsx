import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { ArrowLeft, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default async function AnalysisDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const { data: post } = await supabase
    .from("analysis_posts")
    .select("*")
    .eq("id", params.id)
    .not("published_at", "is", null)
    .single()

  if (!post) notFound()

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/analyses"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Terug naar analyses
      </Link>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {post.featured && <Badge>Featured</Badge>}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {post.published_at &&
            new Date(post.published_at).toLocaleDateString("nl-NL", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
        </div>
      </div>

      <h1 className="mb-2 text-3xl font-bold leading-tight">{post.title}</h1>

      {post.subtitle && (
        <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
          {post.subtitle}
        </p>
      )}

      <div className="border-t border-border pt-8">
        <div
          className="prose prose-invert max-w-none prose-headings:text-foreground prose-p:text-foreground/80 prose-a:text-accent prose-strong:text-foreground prose-code:text-accent"
          dangerouslySetInnerHTML={{ __html: post.body }}
        />
      </div>
    </article>
  )
}
