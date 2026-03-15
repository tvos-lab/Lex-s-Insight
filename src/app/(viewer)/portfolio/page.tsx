import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PortfolioPerformanceClient } from "@/components/portfolio-performance-client"
import { Lock, TrendingUp } from "lucide-react"
import type { BenchmarkName } from "@/types/database"

export default async function ViewerPortfolioPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user.id)
    .single()

  const tier = profile?.tier ?? 3

  // Access denied for tier 3
  if (tier > 2) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md text-center">
          <CardContent className="p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-border/50">
              <Lock className="h-6 w-6 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">Geen toegang</h2>
            <p className="text-sm text-muted-foreground">
              Portfolio performance is beschikbaar voor Tier 1 en Tier 2 gebruikers.
              Neem contact op met de beheerder voor een upgrade.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const [snapshotsRes, benchmarksRes] = await Promise.all([
    supabase
      .from("portfolio_snapshots")
      .select("snapshot_datetime, portfolio_index_value")
      .order("snapshot_datetime", { ascending: true }),
    supabase
      .from("benchmark_series")
      .select("date, benchmark_name, benchmark_value")
      .order("date", { ascending: true }),
  ])

  const snapshots = snapshotsRes.data ?? []
  const benchmarks = benchmarksRes.data ?? []

  // Build date-keyed map
  const dateMap = new Map<string, {
    portfolio?: number
    acwi?: number
    sp500?: number
    stoxx?: number
  }>()

  for (const s of snapshots) {
    const date = s.snapshot_datetime.split("T")[0]
    const existing = dateMap.get(date) ?? {}
    existing.portfolio = s.portfolio_index_value
    dateMap.set(date, existing)
  }

  for (const b of benchmarks) {
    const date = b.date.split("T")[0]
    const existing = dateMap.get(date) ?? {}
    const name = b.benchmark_name as BenchmarkName
    if (name === "ACWI") existing.acwi = b.benchmark_value
    else if (name === "S&P 500") existing.sp500 = b.benchmark_value
    else if (name === "STOXX Europe") existing.stoxx = b.benchmark_value
    dateMap.set(date, existing)
  }

  const sortedDates = Array.from(dateMap.keys()).sort()
  const chartData = sortedDates.map((date) => ({
    date,
    portfolio: dateMap.get(date)?.portfolio ?? null,
    acwi: dateMap.get(date)?.acwi ?? null,
    sp500: dateMap.get(date)?.sp500 ?? null,
    stoxx: dateMap.get(date)?.stoxx ?? null,
  }))

  // Summary stats
  const first = snapshots.length > 0 ? snapshots[0].portfolio_index_value : null
  const last = snapshots.length > 0 ? snapshots[snapshots.length - 1].portfolio_index_value : null
  const totalReturn = first && last ? ((last - first) / first) * 100 : null

  function getBenchmarkReturn(name: BenchmarkName) {
    const series = benchmarks.filter((b) => b.benchmark_name === name)
    if (series.length < 2) return null
    const f = series[0].benchmark_value
    const l = series[series.length - 1].benchmark_value
    return ((l - f) / f) * 100
  }

  const benchmarkReturns = [
    { name: "ACWI", ret: getBenchmarkReturn("ACWI") },
    { name: "S&P 500", ret: getBenchmarkReturn("S&P 500") },
    { name: "STOXX Europe", ret: getBenchmarkReturn("STOXX Europe") },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
          <TrendingUp className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Portfolio Performance</h1>
          <p className="text-sm text-muted-foreground">
            Rendement vs benchmarks, geïndexeerd op 100
          </p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Huidige index
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {last !== null ? Number(last).toFixed(2) : "—"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Totaal rendement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold tabular-nums ${
              totalReturn !== null
                ? totalReturn >= 0 ? "text-success" : "text-danger"
                : ""
            }`}>
              {totalReturn !== null
                ? `${totalReturn >= 0 ? "+" : ""}${totalReturn.toFixed(2)}%`
                : "—"}
            </p>
          </CardContent>
        </Card>

        {benchmarkReturns.map((bm) => {
          const outperf = totalReturn !== null && bm.ret !== null ? totalReturn - bm.ret : null
          return (
            <Card key={bm.name}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  vs {bm.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-2xl font-bold tabular-nums ${
                  outperf !== null
                    ? outperf >= 0 ? "text-success" : "text-danger"
                    : ""
                }`}>
                  {outperf !== null
                    ? `${outperf >= 0 ? "+" : ""}${outperf.toFixed(2)}%`
                    : "—"}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Performance grafiek</CardTitle>
        </CardHeader>
        <CardContent>
          <PortfolioPerformanceClient data={chartData} />
        </CardContent>
      </Card>
    </div>
  )
}
