import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"

interface PerformanceBannerProps {
  currentIndex: number | null
  totalReturn: number | null
}

export function PerformanceBanner({ currentIndex, totalReturn }: PerformanceBannerProps) {
  const isPositive = totalReturn !== null && totalReturn >= 0

  return (
    <Card className="overflow-hidden border-accent/20 bg-gradient-to-r from-accent/5 via-card to-card">
      <CardContent className="flex items-center gap-6 p-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10">
          {isPositive ? (
            <TrendingUp className="h-7 w-7 text-success" />
          ) : (
            <TrendingDown className="h-7 w-7 text-danger" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">Portfolio Performance</p>
          <div className="mt-1 flex items-baseline gap-4">
            <span className="text-3xl font-bold tabular-nums">
              {currentIndex !== null ? currentIndex.toFixed(2) : "—"}
            </span>
            {totalReturn !== null && (
              <span
                className={`text-lg font-semibold ${
                  isPositive ? "text-success" : "text-danger"
                }`}
              >
                {isPositive ? "+" : ""}
                {totalReturn.toFixed(2)}%
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Geïndexeerd op 100 bij start
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
