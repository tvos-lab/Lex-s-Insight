"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function InviteForm() {
  const [email, setEmail] = useState("")
  const [tier, setTier] = useState(3)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    const { data, error: insertError } = await supabase
      .from("invites")
      .insert({ email, tier })
      .select("token")
      .single()

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    const inviteUrl = `${window.location.origin}/invite/${data.token}`
    setSuccess(inviteUrl)
    setEmail("")
    setLoading(false)
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nieuwe uitnodiging</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <div className="flex-1 space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="gebruiker@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="w-32 space-y-2">
            <Label htmlFor="invite-tier">Tier</Label>
            <select
              id="invite-tier"
              value={tier}
              onChange={(e) => setTier(Number(e.target.value))}
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm"
            >
              <option value={1}>Tier 1</option>
              <option value={2}>Tier 2</option>
              <option value={3}>Tier 3</option>
            </select>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Versturen..." : "Uitnodigen"}
          </Button>
        </form>
        {success && (
          <div className="mt-4 rounded-md border border-success/30 bg-success/10 p-3">
            <p className="text-sm font-medium text-success">Uitnodiging aangemaakt!</p>
            <p className="mt-1 break-all text-xs text-muted-foreground">
              Link: {success}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => navigator.clipboard.writeText(success)}
            >
              Kopieer link
            </Button>
          </div>
        )}
        {error && (
          <p className="mt-4 text-sm text-danger">{error}</p>
        )}
      </CardContent>
    </Card>
  )
}
