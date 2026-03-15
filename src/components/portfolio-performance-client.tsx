"use client"

import { useState } from "react"
import { PortfolioChart, type DataPoint, type Period } from "@/components/portfolio-chart"

interface PortfolioPerformanceClientProps {
  data: DataPoint[]
}

export function PortfolioPerformanceClient({ data }: PortfolioPerformanceClientProps) {
  const [period, setPeriod] = useState<Period>("all")

  return (
    <PortfolioChart
      data={data}
      selectedPeriod={period}
      onPeriodChange={setPeriod}
    />
  )
}
