import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { ArrowLeft, Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default async function NewsDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const { data: post } = await supabase
    .from("news_posts")
    .select("*")
    .eq("id", params.id)
    .eq("status", "published")
    .single()

  if (!post) notFound()

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/news"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Terug naar nieuws
      </Link>

      {post.image_url && (
        <div className="mb-8 aspect-[2/1] overflow-hidden rounded-xl">
          <img
            src={post.image_url}
            alt={post.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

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

      <h1 className="mb-3 text-3xl font-bold leading-tight">{post.title}</h1>

      {post.intro && (
        <p className="mb-8 text-lg leading-relaxed text-muted-foreground">
          {post.intro}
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
