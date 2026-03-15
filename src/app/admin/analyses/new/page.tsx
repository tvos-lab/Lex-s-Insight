"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { TipTapEditor } from "@/components/tiptap-editor"

export default function NewAnalysisPage() {
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [body, setBody] = useState("")
  const [featured, setFeatured] = useState(false)
  const [visibleTiers, setVisibleTiers] = useState([1, 2, 3])
  const [publish, setPublish] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  function toggleTier(tier: number) {
    setVisibleTiers((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: insertError } = await supabase.from("analysis_posts").insert({
      title,
      subtitle: subtitle || null,
      body,
      featured,
      visible_tiers: visibleTiers,
      published_at: publish ? new Date().toISOString() : null,
      created_by: user.id,
    })

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
      return
    }

    router.push("/admin/analyses")
    router.refresh()
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nieuwe analyse</h1>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subtitle">Subtitel</Label>
              <Input id="subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Optioneel" />
            </div>

            <div className="space-y-2">
              <Label>Inhoud</Label>
              <TipTapEditor content={body} onChange={setBody} />
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="rounded border-border" />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} className="rounded border-border" />
                Direct publiceren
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
                {saving ? "Opslaan..." : "Opslaan"}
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
