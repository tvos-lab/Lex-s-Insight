"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface InviteData {
  email: string
  tier: number
  status: string
  expires_at: string
}

export default function InvitePage() {
  const [invite, setInvite] = useState<InviteData | null>(null)
  const [naam, setNaam] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()
  const params = useParams()
  const token = params.token as string
  const supabase = createClient()

  useEffect(() => {
    async function fetchInvite() {
      const { data, error } = await supabase
        .from("invites")
        .select("email, tier, status, expires_at")
        .eq("token", token)
        .single()

      if (error || !data) {
        setError("Ongeldige uitnodiging.")
        setLoading(false)
        return
      }

      if (data.status !== "pending") {
        setError("Deze uitnodiging is al gebruikt of verlopen.")
        setLoading(false)
        return
      }

      if (new Date(data.expires_at) < new Date()) {
        setError("Deze uitnodiging is verlopen.")
        setLoading(false)
        return
      }

      setInvite(data)
      setLoading(false)
    }

    fetchInvite()
  }, [token, supabase])

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("Wachtwoorden komen niet overeen.")
      return
    }

    if (password.length < 8) {
      setError("Wachtwoord moet minimaal 8 tekens bevatten.")
      return
    }

    if (!invite) return

    setSubmitting(true)

    // Sign up the user with metadata for the trigger
    const { error: signUpError } = await supabase.auth.signUp({
      email: invite.email,
      password,
      options: {
        data: {
          naam,
          role: "viewer",
          tier: invite.tier,
        },
      },
    })

    if (signUpError) {
      setError(signUpError.message)
      setSubmitting(false)
      return
    }

    // Mark invite as accepted
    await supabase
      .from("invites")
      .update({ status: "accepted" })
      .eq("token", token)

    router.push("/")
    router.refresh()
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Uitnodiging laden...</p>
      </div>
    )
  }

  if (error && !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Uitnodiging</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-danger">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Welkom bij Lex&apos;s Insights
          </CardTitle>
          <CardDescription>
            Je bent uitgenodigd als Tier {invite?.tier} viewer.
            Maak je account aan om te beginnen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={invite?.email || ""}
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="naam">Naam</Label>
              <Input
                id="naam"
                type="text"
                placeholder="Je naam"
                value={naam}
                onChange={(e) => setNaam(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Wachtwoord</Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimaal 8 tekens"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Bevestig wachtwoord</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Herhaal je wachtwoord"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-sm text-danger">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Account aanmaken..." : "Account aanmaken"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
