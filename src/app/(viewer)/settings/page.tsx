"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Settings, User, Shield, CheckCircle } from "lucide-react"

const tierDescriptions: Record<number, string> = {
  1: "Full Access — Performance, benchmarks, holdings, nieuws en analyses",
  2: "Performance Viewer — Performance, benchmarks, nieuws en analyses",
  3: "Content Viewer — Nieuws en analyses",
}

export default function ViewerSettingsPage() {
  const [naam, setNaam] = useState("")
  const [email, setEmail] = useState("")
  const [tier, setTier] = useState<number | null>(null)
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from("profiles")
        .select("naam, email, tier, status")
        .eq("id", user.id)
        .single()

      if (profile) {
        setNaam(profile.naam)
        setEmail(profile.email)
        setTier(profile.tier)
        setStatus(profile.status)
      }
      setLoading(false)
    }
    loadProfile()
  }, [supabase])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from("profiles")
      .update({ naam })
      .eq("id", user.id)

    setMessage(error ? "Fout bij opslaan: " + error.message : "Profiel bijgewerkt!")
    setSaving(false)

    // Clear success message after 3s
    if (!error) {
      setTimeout(() => setMessage(null), 3000)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Laden...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <Settings className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Instellingen</h1>
          <p className="text-sm text-muted-foreground">
            Beheer je profiel en accountgegevens
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Profiel</CardTitle>
            </div>
            <CardDescription>Pas je naam aan</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="naam">Naam</Label>
                <Input
                  id="naam"
                  value={naam}
                  onChange={(e) => setNaam(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={email} disabled className="opacity-60" />
                <p className="text-xs text-muted-foreground">
                  Email kan niet gewijzigd worden.
                </p>
              </div>
              {message && (
                <div className={`flex items-center gap-2 text-sm ${
                  message.startsWith("Fout") ? "text-danger" : "text-success"
                }`}>
                  {!message.startsWith("Fout") && <CheckCircle className="h-4 w-4" />}
                  {message}
                </div>
              )}
              <Button type="submit" disabled={saving}>
                {saving ? "Opslaan..." : "Opslaan"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Access level card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Toegang</CardTitle>
            </div>
            <CardDescription>Je huidige toegangsniveau</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-lg font-bold text-accent">
                {tier}
              </div>
              <div>
                <p className="font-medium">Tier {tier}</p>
                <p className="text-sm text-muted-foreground">
                  {tier && tierDescriptions[tier]}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-background p-4">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Je hebt toegang tot
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="success">Nieuws</Badge>
                <Badge variant="success">Analyses</Badge>
                {tier && tier <= 2 && (
                  <>
                    <Badge variant="success">Performance</Badge>
                    <Badge variant="success">Benchmarks</Badge>
                  </>
                )}
                {tier === 1 && (
                  <>
                    <Badge variant="success">Holdings</Badge>
                    <Badge variant="success">Allocatie</Badge>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">Status:</p>
              <Badge variant={status === "active" ? "success" : "danger"}>
                {status === "active" ? "Actief" : "Inactief"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
