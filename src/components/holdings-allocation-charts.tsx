"use client"

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AllocationItem {
  name: string
  value: number
}

interface HoldingsAllocationChartsProps {
  assetClassData: AllocationItem[]
  regionData: AllocationItem[]
  typeData: AllocationItem[]
}

const COLORS = [
  "#6366f1", // indigo
  "#60a5fa", // blue-400
  "#34d399", // emerald
  "#f59e0b", // amber
  "#f87171", // red-400
  "#a78bfa", // violet-400
  "#2dd4bf", // teal-400
  "#fb923c", // orange-400
]

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { name: string } }> }) {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="rounded-lg border border-border bg-[#1a1d27] px-3 py-2 shadow-xl">
      <p className="text-xs font-medium text-foreground">
        {payload[0].payload.name}
      </p>
      <p className="text-xs text-muted-foreground">
        {payload[0].value.toFixed(2)}%
      </p>
    </div>
  )
}

function renderCustomLegend(props: any) {
  const { payload } = props
  if (!payload) return null

  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-2">
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-1.5">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-muted-foreground">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

function AllocationPieChart({ data, title }: { data: AllocationItem[]; title: string }) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex h-48 items-center justify-center">
          <p className="text-xs text-muted-foreground">Geen data</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="45%"
              innerRadius={50}
              outerRadius={75}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={renderCustomLegend} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export function HoldingsAllocationCharts({
  assetClassData,
  regionData,
  typeData,
}: HoldingsAllocationChartsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <AllocationPieChart data={assetClassData} title="Allocatie per Asset Class" />
      <AllocationPieChart data={regionData} title="Allocatie per Regio" />
      <AllocationPieChart data={typeData} title="Allocatie per Type" />
    </div>
  )
}
