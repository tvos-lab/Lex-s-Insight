import { createClient } from "@/lib/supabase/server"
import type { HoldingSnapshot, AssetClass, Region, InstrumentType } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { HoldingsAllocationCharts } from "@/components/holdings-allocation-charts"

export default async function AdminHoldingsPage() {
  const supabase = createClient()

  // Get the latest portfolio snapshot
  const { data: latestSnapshot } = await supabase
    .from("portfolio_snapshots")
    .select("id, snapshot_datetime, portfolio_index_value")
    .order("snapshot_datetime", { ascending: false })
    .limit(1)
    .single()

  let holdings: HoldingSnapshot[] = []

  if (latestSnapshot) {
    const { data } = await supabase
      .from("holding_snapshots")
      .select("*")
      .eq("snapshot_id", latestSnapshot.id)
      .order("weight", { ascending: false })

    holdings = data ?? []
  }

  // Group holdings by asset class
  const grouped = holdings.reduce<Record<string, HoldingSnapshot[]>>((acc, h) => {
    if (!acc[h.asset_class]) acc[h.asset_class] = []
    acc[h.asset_class].push(h)
    return acc
  }, {})

  // Calculate allocations for charts
  const assetClassAllocation = Object.entries(
    holdings.reduce<Record<AssetClass, number>>((acc, h) => {
      acc[h.asset_class] = (acc[h.asset_class] ?? 0) + h.weight
      return acc
    }, {} as Record<AssetClass, number>)
  ).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))

  const regionAllocation = Object.entries(
    holdings.reduce<Record<Region, number>>((acc, h) => {
      acc[h.region] = (acc[h.region] ?? 0) + h.weight
      return acc
    }, {} as Record<Region, number>)
  ).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))

  const typeAllocation = Object.entries(
    holdings.reduce<Record<InstrumentType, number>>((acc, h) => {
      acc[h.instrument_type] = (acc[h.instrument_type] ?? 0) + h.weight
      return acc
    }, {} as Record<InstrumentType, number>)
  ).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }))

  const snapshotDate = latestSnapshot
    ? new Date(latestSnapshot.snapshot_datetime).toLocaleDateString("nl-NL", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Holdings</h1>
        {snapshotDate && (
          <Badge variant="secondary">Snapshot: {snapshotDate}</Badge>
        )}
      </div>

      {holdings.length === 0 ? (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            <p className="text-sm text-muted-foreground">Geen holdings beschikbaar</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Allocation charts */}
          <HoldingsAllocationCharts
            assetClassData={assetClassAllocation}
            regionData={regionAllocation}
            typeData={typeAllocation}
          />

          {/* Holdings table grouped by asset class */}
          <div className="mt-6 space-y-6">
            {Object.entries(grouped)
              .sort(([, a], [, b]) => {
                const totalA = a.reduce((sum, h) => sum + h.weight, 0)
                const totalB = b.reduce((sum, h) => sum + h.weight, 0)
                return totalB - totalA
              })
              .map(([assetClass, assetHoldings]) => {
                const groupWeight = assetHoldings.reduce((sum, h) => sum + h.weight, 0)
                return (
                  <Card key={assetClass}>
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                      <CardTitle className="text-base">{assetClass}</CardTitle>
                      <Badge variant="secondary">
                        {groupWeight.toFixed(1)}%
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border text-left">
                              <th className="pb-3 pr-4 font-medium text-muted-foreground">Symbol</th>
                              <th className="pb-3 pr-4 font-medium text-muted-foreground">Naam</th>
                              <th className="pb-3 pr-4 font-medium text-muted-foreground">Asset Class</th>
                              <th className="pb-3 pr-4 font-medium text-muted-foreground">Regio</th>
                              <th className="pb-3 pr-4 font-medium text-muted-foreground">Type</th>
                              <th className="pb-3 pr-4 text-right font-medium text-muted-foreground">Gewicht %</th>
                              <th className="pb-3 text-right font-medium text-muted-foreground">Prijs</th>
                            </tr>
                          </thead>
                          <tbody>
                            {assetHoldings.map((h) => (
                              <tr
                                key={h.id}
                                className="border-b border-border/50 last:border-0"
                              >
                                <td className="py-3 pr-4 font-mono text-xs font-semibold text-accent">
                                  {h.symbol}
                                </td>
                                <td className="py-3 pr-4 text-foreground">{h.name}</td>
                                <td className="py-3 pr-4">
                                  <Badge variant="secondary">{h.asset_class}</Badge>
                                </td>
                                <td className="py-3 pr-4 text-muted-foreground">{h.region}</td>
                                <td className="py-3 pr-4 text-muted-foreground">{h.instrument_type}</td>
                                <td className="py-3 pr-4 text-right font-medium">
                                  {h.weight.toFixed(2)}%
                                </td>
                                <td className="py-3 text-right font-mono text-sm">
                                  {h.price.toLocaleString("nl-NL", {
                                    style: "currency",
                                    currency: "EUR",
                                  })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
          </div>
        </>
      )}
    </div>
  )
}
