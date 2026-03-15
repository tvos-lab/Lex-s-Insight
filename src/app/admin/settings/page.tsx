"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SettingsPage() {
  const [naam, setNaam] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from("profiles")
        .select("naam, email")
        .eq("id", user.id)
        .single()

      if (profile) {
        setNaam(profile.naam)
        setEmail(profile.email)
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

    if (error) {
      setMessage("Fout bij opslaan: " + error.message)
    } else {
      setMessage("Profiel bijgewerkt!")
    }
    setSaving(false)
    router.refresh()
  }

  if (loading) {
    return <div className="text-muted-foreground">Laden...</div>
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Instellingen</h1>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Profiel</CardTitle>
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
              <Input id="email" value={email} disabled />
              <p className="text-xs text-muted-foreground">
                Email kan niet gewijzigd worden.
              </p>
            </div>
            {message && (
              <p className={`text-sm ${message.startsWith("Fout") ? "text-danger" : "text-success"}`}>
                {message}
              </p>
            )}
            <Button type="submit" disabled={saving}>
              {saving ? "Opslaan..." : "Opslaan"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
