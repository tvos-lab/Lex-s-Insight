"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import {
  Home,
  Newspaper,
  FileText,
  TrendingUp,
  PieChart,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react"
import { useState } from "react"
import type { Profile } from "@/types/database"

const allNavItems = [
  { href: "/", label: "Home", icon: Home, maxTier: 3 },
  { href: "/news", label: "Nieuws", icon: Newspaper, maxTier: 3 },
  { href: "/analyses", label: "Analyses", icon: FileText, maxTier: 3 },
  { href: "/portfolio", label: "Portfolio", icon: TrendingUp, maxTier: 2 },
  { href: "/holdings", label: "Holdings", icon: PieChart, maxTier: 1 },
  { href: "/settings", label: "Instellingen", icon: Settings, maxTier: 3 },
]

export function ViewerNavbar({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [mobileOpen, setMobileOpen] = useState(false)

  const tier = profile.tier ?? 3
  const visibleItems = allNavItems.filter((item) => tier <= item.maxTier)

  function isActive(href: string) {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(href + "/")
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-accent-hover text-xs font-bold text-white shadow-md shadow-accent/20">
            L
          </div>
          <span className="text-sm font-bold tracking-tight">Lex&apos;s Insights</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-0.5 md:flex">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                isActive(item.href)
                  ? "bg-accent/10 font-medium text-accent"
                  : "text-muted-foreground hover:bg-card-hover hover:text-foreground"
              )}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          ))}
        </div>

        {/* Desktop user */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/10 text-xs font-medium text-accent">
            {(profile.naam || "U").charAt(0).toUpperCase()}
          </div>
          <div className="text-right">
            <p className="text-xs font-medium leading-tight">{profile.naam}</p>
            <p className="text-[10px] text-muted-foreground">Tier {tier}</p>
          </div>
          <button
            onClick={handleLogout}
            className="ml-1 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-card-hover hover:text-foreground"
            title="Uitloggen"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-md p-1.5 text-muted-foreground md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-border bg-card p-4 md:hidden">
          <div className="mb-4 flex items-center gap-3 border-b border-border pb-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 text-sm font-medium text-accent">
              {(profile.naam || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{profile.naam}</p>
              <p className="text-xs text-muted-foreground">Tier {tier}</p>
            </div>
          </div>
          <div className="space-y-1">
            {visibleItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                  isActive(item.href)
                    ? "bg-accent/10 font-medium text-accent"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Uitloggen
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
