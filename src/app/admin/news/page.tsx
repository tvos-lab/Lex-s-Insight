import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { DeleteButton } from "@/components/delete-button"

export default async function AdminNewsPage() {
  const supabase = createClient()
  const { data: posts } = await supabase
    .from("news_posts")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Nieuws</h1>
        <Link href="/admin/news/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nieuw bericht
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
                  <th className="p-4 font-medium">Status</th>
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
                    <td className="p-4">
                      <Badge variant={post.status === "published" ? "success" : "secondary"}>
                        {post.status}
                      </Badge>
                    </td>
                    <td className="p-4">{post.featured ? "Ja" : "—"}</td>
                    <td className="p-4 text-muted-foreground">
                      {post.visible_tiers?.join(", ")}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString("nl-NL")
                        : "—"}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/news/${post.id}/edit`}>
                          <Button variant="ghost" size="sm">Bewerk</Button>
                        </Link>
                        <DeleteButton table="news_posts" id={post.id} />
                      </div>
                    </td>
                  </tr>
                ))}
                {(!posts || posts.length === 0) && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      Nog geen nieuwsberichten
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
