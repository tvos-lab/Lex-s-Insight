"use client"

import { useMemo } from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { cn } from "@/lib/utils"

export type Period = "all" | "ytd" | "1m" | "3m" | "1y"

export interface DataPoint {
  date: string
  portfolio?: number | null
  acwi?: number | null
  sp500?: number | null
  stoxx?: number | null
}

interface PortfolioChartProps {
  data: DataPoint[]
  selectedPeriod: Period
  onPeriodChange: (period: Period) => void
}

const periodLabels: { value: Period; label: string }[] = [
  { value: "all", label: "Since Start" },
  { value: "ytd", label: "YTD" },
  { value: "1m", label: "1M" },
  { value: "3m", label: "3M" },
  { value: "1y", label: "1Y" },
]

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString("nl-NL", { day: "numeric", month: "short", year: "2-digit" })
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-lg border border-border bg-[#1a1d27] px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs font-medium text-muted-foreground">
        {label ? formatDate(label) : ""}
      </p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-xs text-muted-foreground">{entry.name}</span>
          </div>
          <span className="text-xs font-semibold text-foreground">
            {entry.value?.toFixed(2)}
          </span>
        </div>
      ))}
    </div>
  )
}

export function PortfolioChart({ data, selectedPeriod, onPeriodChange }: PortfolioChartProps) {
  const hasData = data.length > 0

  const filteredData = useMemo(() => {
    if (!hasData) return []
    if (selectedPeriod === "all") return data

    const now = new Date()
    let cutoff: Date

    switch (selectedPeriod) {
      case "ytd":
        cutoff = new Date(now.getFullYear(), 0, 1)
        break
      case "1m":
        cutoff = new Date(now)
        cutoff.setMonth(cutoff.getMonth() - 1)
        break
      case "3m":
        cutoff = new Date(now)
        cutoff.setMonth(cutoff.getMonth() - 3)
        break
      case "1y":
        cutoff = new Date(now)
        cutoff.setFullYear(cutoff.getFullYear() - 1)
        break
      default:
        return data
    }

    return data.filter((d) => new Date(d.date) >= cutoff)
  }, [data, selectedPeriod, hasData])

  // Re-index to 100 at start of filtered range
  const indexedData = useMemo(() => {
    if (filteredData.length === 0) return []

    const first = filteredData[0]
    const basePortfolio = first.portfolio ?? 100
    const baseAcwi = first.acwi ?? 100
    const baseSp500 = first.sp500 ?? 100
    const baseStoxx = first.stoxx ?? 100

    return filteredData.map((d) => ({
      date: d.date,
      Portfolio: d.portfolio != null ? (d.portfolio / basePortfolio) * 100 : null,
      ACWI: d.acwi != null ? (d.acwi / baseAcwi) * 100 : null,
      "S&P 500": d.sp500 != null ? (d.sp500 / baseSp500) * 100 : null,
      "STOXX Europe": d.stoxx != null ? (d.stoxx / baseStoxx) * 100 : null,
    }))
  }, [filteredData])

  if (!hasData) {
    return (
      <div className="flex h-80 items-center justify-center rounded-lg border border-border bg-card">
        <p className="text-sm text-muted-foreground">Geen data beschikbaar</p>
      </div>
    )
  }

  return (
    <div>
      {/* Period filter buttons */}
      <div className="mb-4 flex gap-2">
        {periodLabels.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => onPeriodChange(value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              selectedPeriod === value
                ? "bg-accent text-white"
                : "bg-card text-muted-foreground hover:bg-card-hover hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {indexedData.length === 0 ? (
        <div className="flex h-80 items-center justify-center rounded-lg border border-border bg-card">
          <p className="text-sm text-muted-foreground">Geen data beschikbaar voor deze periode</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={indexedData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2e3a" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickLine={{ stroke: "#2a2e3a" }}
              axisLine={{ stroke: "#2a2e3a" }}
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              tickLine={{ stroke: "#2a2e3a" }}
              axisLine={{ stroke: "#2a2e3a" }}
              domain={["auto", "auto"]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "#6b7280" }}
            />
            <Line
              type="monotone"
              dataKey="Portfolio"
              stroke="#6366f1"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#6366f1" }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="ACWI"
              stroke="#6b7280"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, fill: "#6b7280" }}
              connectNulls
              strokeDasharray="4 2"
            />
            <Line
              type="monotone"
              dataKey="S&P 500"
              stroke="#60a5fa"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, fill: "#60a5fa" }}
              connectNulls
              strokeDasharray="4 2"
            />
            <Line
              type="monotone"
              dataKey="STOXX Europe"
              stroke="#34d399"
              strokeWidth={1.5}
              dot={false}
              activeDot={{ r: 3, fill: "#34d399" }}
              connectNulls
              strokeDasharray="4 2"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
