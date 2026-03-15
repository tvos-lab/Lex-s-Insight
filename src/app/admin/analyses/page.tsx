import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { DeleteButton } from "@/components/delete-button"

export default async function AdminAnalysesPage() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from("analysis_posts")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analyses</h1>
        <Link href="/admin/analyses/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nieuwe analyse
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-4 font-medium">Titel</th>
                  <th className="p-4 font-medium">Subtitel</th>
                  <th className="p-4 font-medium">Featured</th>
                  <th className="p-4 font-medium">Tiers</th>
                  <th className="p-4 font-medium">Gepubliceerd</th>
                  <th className="p-4 font-medium">Acties</th>
                </tr>
              </thead>
              <tbody>
                {posts?.map((post) => (
                  <tr key={post.id} className="border-b border-border/50">
                    <td className="p-4 font-medium">{post.title}</td>
                    <td className="p-4 text-muted-foreground">{post.subtitle || "—"}</td>
                    <td className="p-4">{post.featured ? "Ja" : "—"}</td>
                    <td className="p-4 text-muted-foreground">{post.visible_tiers?.join(", ")}</td>
                    <td className="p-4 text-muted-foreground">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString("nl-NL") : "—"}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/analyses/${post.id}/edit`}>
                          <Button variant="ghost" size="sm">Bewerk</Button>
                        </Link>
                        <DeleteButton table="analysis_posts" id={post.id} />
                      </div>
                    </td>
                  </tr>
                ))}
                {(!posts || posts.length === 0) && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      Nog geen analyses
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
