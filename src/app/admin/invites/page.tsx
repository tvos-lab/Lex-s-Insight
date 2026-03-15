import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { InviteForm } from "./invite-form"

export default async function InvitesPage() {
  const supabase = createClient()
  const { data: invites } = await supabase
    .from("invites")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Uitnodigingen</h1>

      <InviteForm />

      <Card>
        <CardHeader>
          <CardTitle>Verstuurde uitnodigingen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Email</th>
                  <th className="pb-3 pr-4 font-medium">Tier</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Verloopt op</th>
                  <th className="pb-3 font-medium">Aangemaakt</th>
                </tr>
              </thead>
              <tbody>
                {invites?.map((invite) => (
                  <tr key={invite.id} className="border-b border-border/50">
                    <td className="py-3 pr-4 font-medium">{invite.email}</td>
                    <td className="py-3 pr-4">Tier {invite.tier}</td>
                    <td className="py-3 pr-4">
                      <Badge
                        variant={
                          invite.status === "accepted"
                            ? "success"
                            : invite.status === "expired"
                            ? "danger"
                            : "secondary"
                        }
                      >
                        {invite.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {new Date(invite.expires_at).toLocaleDateString("nl-NL")}
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(invite.created_at).toLocaleDateString("nl-NL")}
                    </td>
                  </tr>
                ))}
                {(!invites || invites.length === 0) && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      Nog geen uitnodigingen verstuurd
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
