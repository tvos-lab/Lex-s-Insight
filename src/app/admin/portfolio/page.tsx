import { createClient } from "@/lib/supabase/server"
import type { PortfolioSnapshot, BenchmarkSeries, BenchmarkName } from "@/types/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PortfolioPerformanceClient } from "@/components/portfolio-performance-client"

export default async function AdminPortfolioPage() {
  const supabase = createClient()

  // Fetch portfolio snapshots and benchmark series in parallel
  const [snapshotsRes, benchmarksRes] = await Promise.all([
    supabase
      .from("portfolio_snapshots")
      .select("*")
      .order("snapshot_datetime", { ascending: true }),
    supabase
      .from("benchmark_series")
      .select("*")
      .order("date", { ascending: true }),
  ])

  const snapshots: PortfolioSnapshot[] = snapshotsRes.data ?? []
  const benchmarks: BenchmarkSeries[] = benchmarksRes.data ?? []

  // Build a date-keyed map combining portfolio + benchmarks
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
    const name: BenchmarkName = b.benchmark_name
    if (name === "ACWI") existing.acwi = b.benchmark_value
    else if (name === "S&P 500") existing.sp500 = b.benchmark_value
    else if (name === "STOXX Europe") existing.stoxx = b.benchmark_value
    dateMap.set(date, existing)
  }

  // Sort by date and build data array
  const sortedDates = Array.from(dateMap.keys()).sort()
  const chartData = sortedDates.map((date) => ({
    date,
    portfolio: dateMap.get(date)?.portfolio ?? null,
    acwi: dateMap.get(date)?.acwi ?? null,
    sp500: dateMap.get(date)?.sp500 ?? null,
    stoxx: dateMap.get(date)?.stoxx ?? null,
  }))

  // Calculate summary stats
  const latestPortfolio = snapshots.length > 0
    ? snapshots[snapshots.length - 1].portfolio_index_value
    : null
  const firstPortfolio = snapshots.length > 0
    ? snapshots[0].portfolio_index_value
    : null
  const totalReturn = latestPortfolio && firstPortfolio
    ? ((latestPortfolio - firstPortfolio) / firstPortfolio) * 100
    : null

  // Get latest benchmark values for outperformance calc
  function getLatestBenchmarkReturn(name: BenchmarkName): number | null {
    const series = benchmarks.filter((b) => b.benchmark_name === name)
    if (series.length < 2) return null
    const first = series[0].benchmark_value
    const last = series[series.length - 1].benchmark_value
    return ((last - first) / first) * 100
  }

  const acwiReturn = getLatestBenchmarkReturn("ACWI")
  const sp500Return = getLatestBenchmarkReturn("S&P 500")
  const stoxxReturn = getLatestBenchmarkReturn("STOXX Europe")

  const summaryStats = {
    currentIndex: latestPortfolio,
    totalReturn,
    outperformance: {
      acwi: totalReturn != null && acwiReturn != null ? totalReturn - acwiReturn : null,
      sp500: totalReturn != null && sp500Return != null ? totalReturn - sp500Return : null,
      stoxx: totalReturn != null && stoxxReturn != null ? totalReturn - stoxxReturn : null,
    },
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Portfolio Performance</h1>

      {/* Summary cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Huidige Index
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryStats.currentIndex != null
                ? summaryStats.currentIndex.toFixed(2)
                : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Totaal Rendement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              summaryStats.totalReturn != null
                ? summaryStats.totalReturn >= 0 ? "text-success" : "text-danger"
                : ""
            }`}>
              {summaryStats.totalReturn != null
                ? `${summaryStats.totalReturn >= 0 ? "+" : ""}${summaryStats.totalReturn.toFixed(2)}%`
                : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              vs ACWI
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              summaryStats.outperformance.acwi != null
                ? summaryStats.outperformance.acwi >= 0 ? "text-success" : "text-danger"
                : ""
            }`}>
              {summaryStats.outperformance.acwi != null
                ? `${summaryStats.outperformance.acwi >= 0 ? "+" : ""}${summaryStats.outperformance.acwi.toFixed(2)}%`
                : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              vs S&P 500
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              summaryStats.outperformance.sp500 != null
                ? summaryStats.outperformance.sp500 >= 0 ? "text-success" : "text-danger"
                : ""
            }`}>
              {summaryStats.outperformance.sp500 != null
                ? `${summaryStats.outperformance.sp500 >= 0 ? "+" : ""}${summaryStats.outperformance.sp500.toFixed(2)}%`
                : "—"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              vs STOXX Europe
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${
              summaryStats.outperformance.stoxx != null
                ? summaryStats.outperformance.stoxx >= 0 ? "text-success" : "text-danger"
                : ""
            }`}>
              {summaryStats.outperformance.stoxx != null
                ? `${summaryStats.outperformance.stoxx >= 0 ? "+" : ""}${summaryStats.outperformance.stoxx.toFixed(2)}%`
                : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Performance (geindexeerd naar 100)</CardTitle>
        </CardHeader>
        <CardContent>
          <PortfolioPerformanceClient data={chartData} />
        </CardContent>
      </Card>
    </div>
  )
}
