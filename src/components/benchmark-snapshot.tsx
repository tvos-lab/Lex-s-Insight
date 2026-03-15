import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface BenchmarkSnapshotProps {
  benchmarks: { name: string; value: number; return_pct: number }[]
  portfolioReturn: number | null
}

export function BenchmarkSnapshot({ benchmarks, portfolioReturn }: BenchmarkSnapshotProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {benchmarks.map((bm) => {
        const outperformance =
          portfolioReturn !== null ? portfolioReturn - bm.return_pct : null

        return (
          <Card key={bm.name}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                vs {bm.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Benchmark</p>
                  <p
                    className={`text-lg font-semibold tabular-nums ${
                      bm.return_pct >= 0 ? "text-muted-foreground" : "text-danger"
                    }`}
                  >
                    {bm.return_pct >= 0 ? "+" : ""}
                    {bm.return_pct.toFixed(2)}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Outperformance</p>
                  {outperformance !== null ? (
                    <p
                      className={`text-lg font-bold tabular-nums ${
                        outperformance >= 0 ? "text-success" : "text-danger"
                      }`}
                    >
                      {outperformance >= 0 ? "+" : ""}
                      {outperformance.toFixed(2)}%
                    </p>
                  ) : (
                    <p className="text-lg font-bold text-muted-foreground">—</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
