"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react"

interface ParsedRow {
  date: string
  symbol: string
  name: string
  asset_class: string
  region: string
  instrument_type: string
  weight: number
  price: number
  portfolio_index_value: number
}

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<ParsedRow[]>([])
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()

  function parseCSV(text: string): ParsedRow[] {
    const lines = text.trim().split("\n")
    if (lines.length < 2) return []

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase())
    const rows: ParsedRow[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim())
      if (values.length < headers.length) continue

      const row: Record<string, string> = {}
      headers.forEach((h, idx) => (row[h] = values[idx]))

      rows.push({
        date: row.date,
        symbol: row.symbol,
        name: row.name,
        asset_class: row.asset_class,
        region: row.region,
        instrument_type: row.instrument_type,
        weight: parseFloat(row.weight),
        price: parseFloat(row.price),
        portfolio_index_value: parseFloat(row.portfolio_index_value),
      })
    }
    return rows
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (!selected) return

    setFile(selected)
    setResult(null)
    const text = await selected.text()
    const parsed = parseCSV(text)
    setPreview(parsed.slice(0, 10))
  }

  async function handleImport() {
    if (!file) return
    setImporting(true)
    setResult(null)

    const text = await file.text()
    const rows = parseCSV(text)

    if (rows.length === 0) {
      setResult({ success: false, message: "Geen geldige data gevonden in CSV." })
      setImporting(false)
      return
    }

    // Group rows by date to create snapshots
    const grouped = new Map<string, ParsedRow[]>()
    for (const row of rows) {
      const existing = grouped.get(row.date) || []
      existing.push(row)
      grouped.set(row.date, existing)
    }

    let imported = 0
    let errors = 0

    for (const [date, holdings] of grouped) {
      const indexValue = holdings[0].portfolio_index_value

      // Insert portfolio snapshot
      const { data: snapshot, error: snapError } = await supabase
        .from("portfolio_snapshots")
        .insert({
          snapshot_datetime: new Date(date).toISOString(),
          portfolio_index_value: indexValue,
          source_type: "csv",
          import_status: "completed",
        })
        .select("id")
        .single()

      if (snapError || !snapshot) {
        errors++
        continue
      }

      // Insert holding snapshots
      const holdingRows = holdings.map((h) => ({
        snapshot_id: snapshot.id,
        symbol: h.symbol,
        name: h.name,
        asset_class: h.asset_class,
        region: h.region,
        instrument_type: h.instrument_type,
        weight: h.weight,
        price: h.price,
      }))

      const { error: holdError } = await supabase
        .from("holding_snapshots")
        .insert(holdingRows)

      if (holdError) {
        errors++
      } else {
        imported++
      }
    }

    setResult({
      success: errors === 0,
      message: `${imported} snapshot(s) geïmporteerd${errors > 0 ? `, ${errors} fout(en)` : ""}.`,
    })
    setImporting(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">CSV Import</h1>

      <Card>
        <CardHeader>
          <CardTitle>Portfolio data importeren</CardTitle>
          <CardDescription>
            Upload een CSV bestand met portfolio snapshots en holdings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-border/50 bg-background/50 p-4">
            <p className="mb-2 text-sm font-medium">Verwacht CSV formaat:</p>
            <code className="block overflow-x-auto whitespace-nowrap text-xs text-muted-foreground">
              date, symbol, name, asset_class, region, instrument_type, weight, price, portfolio_index_value
            </code>
            <code className="mt-1 block overflow-x-auto whitespace-nowrap text-xs text-muted-foreground">
              2024-01-15, VWRL, Vanguard FTSE All-World, ETF, Globaal, ETF, 35.5, 98.42, 112.4
            </code>
          </div>

          <div
            className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-accent/50"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {file ? file.name : "Klik om een CSV bestand te selecteren"}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {preview.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">
                <FileText className="mr-1 inline h-4 w-4" />
                Preview (eerste {preview.length} rijen):
              </p>
              <div className="overflow-x-auto rounded-md border border-border">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-card text-left text-muted-foreground">
                      <th className="p-2">Date</th>
                      <th className="p-2">Symbol</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Class</th>
                      <th className="p-2">Region</th>
                      <th className="p-2">Weight</th>
                      <th className="p-2">Price</th>
                      <th className="p-2">Index</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className="border-b border-border/30">
                        <td className="p-2">{row.date}</td>
                        <td className="p-2 font-mono">{row.symbol}</td>
                        <td className="p-2">{row.name}</td>
                        <td className="p-2">{row.asset_class}</td>
                        <td className="p-2">{row.region}</td>
                        <td className="p-2">{row.weight}%</td>
                        <td className="p-2">{row.price}</td>
                        <td className="p-2">{row.portfolio_index_value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {result && (
            <div
              className={`flex items-center gap-2 rounded-md p-3 ${
                result.success
                  ? "border border-success/30 bg-success/10 text-success"
                  : "border border-danger/30 bg-danger/10 text-danger"
              }`}
            >
              {result.success ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <p className="text-sm">{result.message}</p>
            </div>
          )}

          <Button onClick={handleImport} disabled={!file || importing}>
            {importing ? "Importeren..." : "Importeren"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
