import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Users, Newspaper, FileText } from "lucide-react"

export default async function AdminDashboard() {
  const supabase = createClient()

  // Fetch dashboard stats
  const [
    { count: userCount },
    { count: newsCount },
    { count: analysisCount },
    { data: latestSnapshot },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("news_posts").select("*", { count: "exact", head: true }),
    supabase.from("analysis_posts").select("*", { count: "exact", head: true }),
    supabase
      .from("portfolio_snapshots")
      .select("portfolio_index_value, snapshot_datetime")
      .order("snapshot_datetime", { ascending: false })
      .limit(1)
      .single(),
  ])

  const stats = [
    {
      title: "Portfolio Index",
      value: latestSnapshot?.portfolio_index_value
        ? Number(latestSnapshot.portfolio_index_value).toFixed(2)
        : "—",
      icon: TrendingUp,
      description: latestSnapshot?.snapshot_datetime
        ? `Laatst bijgewerkt: ${new Date(latestSnapshot.snapshot_datetime).toLocaleDateString("nl-NL")}`
        : "Geen data",
    },
    {
      title: "Gebruikers",
      value: userCount ?? 0,
      icon: Users,
      description: "Actieve accounts",
    },
    {
      title: "Nieuwsberichten",
      value: newsCount ?? 0,
      icon: Newspaper,
      description: "Totaal aantal posts",
    },
    {
      title: "Analyses",
      value: analysisCount ?? 0,
      icon: FileText,
      description: "Totaal aantal analyses",
    },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
