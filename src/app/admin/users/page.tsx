import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserActions } from "./user-actions"

export default async function UsersPage() {
  const supabase = createClient()
  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Gebruikers</h1>

      <Card>
        <CardHeader>
          <CardTitle>Alle gebruikers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Naam</th>
                  <th className="pb-3 pr-4 font-medium">Email</th>
                  <th className="pb-3 pr-4 font-medium">Rol</th>
                  <th className="pb-3 pr-4 font-medium">Tier</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Laatste login</th>
                  <th className="pb-3 font-medium">Acties</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="py-3 pr-4 font-medium">{user.naam}</td>
                    <td className="py-3 pr-4 text-muted-foreground">{user.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      {user.tier ? `Tier ${user.tier}` : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={user.status === "active" ? "success" : "danger"}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {user.last_login
                        ? new Date(user.last_login).toLocaleDateString("nl-NL")
                        : "Nooit"}
                    </td>
                    <td className="py-3">
                      {user.role !== "admin" && (
                        <UserActions userId={user.id} currentTier={user.tier} currentStatus={user.status} />
                      )}
                    </td>
                  </tr>
                ))}
                {(!users || users.length === 0) && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">
                      Geen gebruikers gevonden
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
