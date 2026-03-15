"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { TipTapEditor } from "@/components/tiptap-editor"

export default function EditNewsPage() {
  const [title, setTitle] = useState("")
  const [intro, setIntro] = useState("")
  const [body, setBody] = useState("")
  const [status, setStatus] = useState<"draft" | "published">("draft")
  const [featured, setFeatured] = useState(false)
  const [visibleTiers, setVisibleTiers] = useState([1, 2, 3])
  const [imageUrl, setImageUrl] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("news_posts")
        .select("*")
        .eq("id", params.id)
        .single()

      if (data) {
        setTitle(data.title)
        setIntro(data.intro || "")
        setBody(data.body)
        setStatus(data.status)
        setFeatured(data.featured)
        setVisibleTiers(data.visible_tiers || [1, 2, 3])
        setImageUrl(data.image_url || "")
      }
      setLoading(false)
    }
    load()
  }, [params.id, supabase])

  function toggleTier(tier: number) {
    setVisibleTiers((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const { error: updateError } = await supabase
      .from("news_posts")
      .update({
        title,
        intro: intro || null,
        body,
        status,
        featured,
        visible_tiers: visibleTiers,
        image_url: imageUrl || null,
        published_at: status === "published" ? new Date().toISOString() : null,
      })
      .eq("id", params.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    router.push("/admin/news")
    router.refresh()
  }

  if (loading) return <div className="text-muted-foreground">Laden...</div>

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Bericht bewerken</h1>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="intro">Intro</Label>
              <Input id="intro" value={intro} onChange={(e) => setIntro(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Inhoud</Label>
              <TipTapEditor content={body} onChange={setBody} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm"
                >
                  <option value="draft">Concept</option>
                  <option value="published">Gepubliceerd</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Afbeelding URL</Label>
                <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="rounded border-border" />
                Featured
              </label>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Zichtbaar voor:</span>
                {[1, 2, 3].map((tier) => (
                  <label key={tier} className="flex items-center gap-1 text-sm">
                    <input type="checkbox" checked={visibleTiers.includes(tier)} onChange={() => toggleTier(tier)} className="rounded border-border" />
                    Tier {tier}
                  </label>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            <div className="flex gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? "Bijwerken..." : "Bijwerken"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Annuleren
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
