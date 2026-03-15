import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lock, PieChart } from "lucide-react"
import { HoldingsAllocationCharts } from "@/components/holdings-allocation-charts"

export default async function ViewerHoldingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user.id)
    .single()

  const tier = profile?.tier ?? 3

  // Access denied for tier 2 and 3
  if (tier > 1) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md text-center">
          <CardContent className="p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-border/50">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">Geen toegang</h2>
            <p className="text-sm text-muted-foreground">
              Holdings en portefeuille-samenstelling zijn alleen beschikbaar voor Tier 1 gebruikers.
              Neem contact op met de beheerder voor een upgrade.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Get latest snapshot
  const { data: latestSnapshot } = await supabase
    .from("portfolio_snapshots")
    .select("id, snapshot_datetime, portfolio_index_value")
    .order("snapshot_datetime", { ascending: false })
    .limit(1)
    .single()

  let holdings: any[] = []
  if (latestSnapshot) {
    const { data } = await supabase
      .from("holding_snapshots")
      .select("*")
      .eq("snapshot_id", latestSnapshot.id)
      .order("weight", { ascending: false })

    holdings = data || []
  }

  // Group by asset class
  const byClass = holdings.reduce((acc, h) => {
    if (!acc[h.asset_class]) acc[h.asset_class] = []
    acc[h.asset_class].push(h)
    return acc
  }, {} as Record<string, any[]>)

  // Build allocation data for pie charts
  function buildAllocation(key: string) {
    const map = new Map<string, number>()
    for (const h of holdings) {
      const val = map.get(h[key]) ?? 0
      map.set(h[key], val + Number(h.weight))
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value)
  }

  const assetClassData = buildAllocation("asset_class")
  const regionData = buildAllocation("region")
  const typeData = buildAllocation("instrument_type")

  const totalWeight = holdings.reduce((sum, h) => sum + Number(h.weight), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <PieChart className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Holdings</h1>
          <p className="text-sm text-muted-foreground">
            {latestSnapshot
              ? `Portefeuille-samenstelling per ${new Date(latestSnapshot.snapshot_datetime).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}`
              : "Geen data beschikbaar"}
          </p>
        </div>
      </div>

      {holdings.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-card">
          <p className="text-muted-foreground">Geen holdings data beschikbaar.</p>
        </div>
      ) : (
        <>
          {/* Summary row */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Posities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{holdings.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Asset classes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{Object.keys(byClass).length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Totale weging
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tabular-nums">{totalWeight.toFixed(1)}%</p>
              </CardContent>
            </Card>
          </div>

          {/* Allocation pie charts */}
          <HoldingsAllocationCharts
            assetClassData={assetClassData}
            regionData={regionData}
            typeData={typeData}
          />

          {/* Holdings tables grouped by asset class */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Alle posities</h2>
            {Object.entries(byClass).map(([assetClass, items]) => (
              <Card key={assetClass}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    {assetClass}
                    <Badge variant="secondary">
                      {(items as any[]).length} {(items as any[]).length === 1 ? "positie" : "posities"}
                    </Badge>
                    <span className="ml-auto text-sm font-normal text-muted-foreground">
                      {(items as any[]).reduce((s: number, h: any) => s + Number(h.weight), 0).toFixed(1)}%
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-left text-xs text-muted-foreground">
                          <th className="pb-2 pr-4 font-medium">Symbol</th>
                          <th className="pb-2 pr-4 font-medium">Naam</th>
                          <th className="hidden pb-2 pr-4 font-medium sm:table-cell">Regio</th>
                          <th className="hidden pb-2 pr-4 font-medium md:table-cell">Type</th>
                          <th className="pb-2 pr-4 text-right font-medium">Weging</th>
                          <th className="pb-2 text-right font-medium">Prijs</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(items as any[]).map((h: any) => (
                          <tr key={h.id} className="border-b border-border/30">
                            <td className="py-2.5 pr-4 font-mono text-sm text-accent">
                              {h.symbol}
                            </td>
                            <td className="py-2.5 pr-4 font-medium">{h.name}</td>
                            <td className="hidden py-2.5 pr-4 text-muted-foreground sm:table-cell">
                              {h.region}
                            </td>
                            <td className="hidden py-2.5 pr-4 text-muted-foreground md:table-cell">
                              {h.instrument_type}
                            </td>
                            <td className="py-2.5 pr-4 text-right tabular-nums">
                              <div className="flex items-center justify-end gap-2">
                                <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-border sm:block">
                                  <div
                                    className="h-full rounded-full bg-accent"
                                    style={{ width: `${Math.min(Number(h.weight), 100)}%` }}
                                  />
                                </div>
                                {Number(h.weight).toFixed(1)}%
                              </div>
                            </td>
                            <td className="py-2.5 text-right font-mono tabular-nums">
                              &euro;{Number(h.price).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
