"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

interface UserActionsProps {
  userId: string
  currentTier: number | null
  currentStatus: string
}

export function UserActions({ userId, currentTier, currentStatus }: UserActionsProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function updateTier(tier: number) {
    setLoading(true)
    await supabase.from("profiles").update({ tier }).eq("id", userId)
    router.refresh()
    setLoading(false)
  }

  async function toggleStatus() {
    setLoading(true)
    const newStatus = currentStatus === "active" ? "inactive" : "active"
    await supabase.from("profiles").update({ status: newStatus }).eq("id", userId)
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentTier ?? ""}
        onChange={(e) => updateTier(Number(e.target.value))}
        disabled={loading}
        className="h-8 rounded-md border border-border bg-background px-2 text-xs"
      >
        <option value={1}>Tier 1</option>
        <option value={2}>Tier 2</option>
        <option value={3}>Tier 3</option>
      </select>
      <Button
        variant={currentStatus === "active" ? "destructive" : "outline"}
        size="sm"
        onClick={toggleStatus}
        disabled={loading}
      >
        {currentStatus === "active" ? "Deactiveer" : "Activeer"}
      </Button>
    </div>
  )
}
