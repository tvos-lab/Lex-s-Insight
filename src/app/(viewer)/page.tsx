import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PerformanceBanner } from "@/components/performance-banner"
import { BenchmarkSnapshot } from "@/components/benchmark-snapshot"
import {
  TrendingUp,
  Newspaper,
  FileText,
  PieChart,
  ArrowRight,
} from "lucide-react"
import type { BenchmarkName } from "@/types/database"

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/login")

  const tier = profile.tier ?? 3

  // Fetch news & analyses (all tiers see these)
  const [newsRes, analysesRes] = await Promise.all([
    supabase
      .from("news_posts")
      .select("id, title, intro, featured, published_at, image_url")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(6),
    supabase
      .from("analysis_posts")
      .select("id, title, subtitle, featured, published_at")
      .not("published_at", "is", null)
      .order("published_at", { ascending: false })
      .limit(4),
  ])

  const news = newsRes.data ?? []
  const analyses = analysesRes.data ?? []

  // Fetch performance data for tier 1 & 2
  let performanceData: {
    currentIndex: number | null
    totalReturn: number | null
    benchmarks: { name: string; value: number; return_pct: number }[]
  } | null = null

  if (tier <= 2) {
    const [snapshotsRes, benchmarksRes] = await Promise.all([
      supabase
        .from("portfolio_snapshots")
        .select("portfolio_index_value, snapshot_datetime")
        .order("snapshot_datetime", { ascending: true }),
      supabase
        .from("benchmark_series")
        .select("date, benchmark_name, benchmark_value")
        .order("date", { ascending: true }),
    ])

    const snapshots = snapshotsRes.data ?? []
    const benchmarks = benchmarksRes.data ?? []

    const first = snapshots.length > 0 ? snapshots[0].portfolio_index_value : null
    const last = snapshots.length > 0 ? snapshots[snapshots.length - 1].portfolio_index_value : null
    const totalReturn = first && last ? ((last - first) / first) * 100 : null

    function getBenchmarkReturn(name: BenchmarkName) {
      const series = benchmarks.filter((b) => b.benchmark_name === name)
      if (series.length < 2) return null
      const f = series[0].benchmark_value
      const l = series[series.length - 1].benchmark_value
      return { value: l, return_pct: ((l - f) / f) * 100 }
    }

    const acwi = getBenchmarkReturn("ACWI")
    const sp500 = getBenchmarkReturn("S&P 500")
    const stoxx = getBenchmarkReturn("STOXX Europe")

    performanceData = {
      currentIndex: last,
      totalReturn,
      benchmarks: [
        acwi ? { name: "ACWI", ...acwi } : null,
        sp500 ? { name: "S&P 500", ...sp500 } : null,
        stoxx ? { name: "STOXX Europe", ...stoxx } : null,
      ].filter(Boolean) as { name: string; value: number; return_pct: number }[],
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold">
          Welkom, {profile.naam || "gebruiker"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hier is je overzicht van vandaag.
        </p>
      </div>

      {/* Performance Banner — Tier 1 & 2 only */}
      {tier <= 2 && performanceData && (
        <PerformanceBanner
          currentIndex={performanceData.currentIndex}
          totalReturn={performanceData.totalReturn}
        />
      )}

      {/* Benchmark Snapshot — Tier 1 & 2 only */}
      {tier <= 2 && performanceData && performanceData.benchmarks.length > 0 && (
        <BenchmarkSnapshot
          benchmarks={performanceData.benchmarks}
          portfolioReturn={performanceData.totalReturn}
        />
      )}

      {/* Quick nav cards — Tier 1 & 2 */}
      {tier <= 2 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/portfolio">
            <Card className="group transition-colors hover:bg-card-hover">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <TrendingUp className="h-5 w-5 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Portfolio Performance</p>
                  <p className="text-xs text-muted-foreground">Bekijk rendement vs benchmarks</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </Link>

          {tier === 1 && (
            <Link href="/holdings">
              <Card className="group transition-colors hover:bg-card-hover">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                    <PieChart className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Holdings</p>
                    <p className="text-xs text-muted-foreground">Bekijk posities &amp; allocatie</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </CardContent>
              </Card>
            </Link>
          )}

          <Link href="/news">
            <Card className="group transition-colors hover:bg-card-hover">
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <Newspaper className="h-5 w-5 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Nieuws</p>
                  <p className="text-xs text-muted-foreground">Laatste updates</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </Link>
        </div>
      )}

      {/* Featured news */}
      {news.filter((n) => n.featured).length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Uitgelicht</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {news
              .filter((n) => n.featured)
              .slice(0, 2)
              .map((post) => (
                <Link key={post.id} href={`/news/${post.id}`}>
                  <Card className="group h-full overflow-hidden transition-colors hover:bg-card-hover">
                    {post.image_url && (
                      <div className="aspect-[2/1] overflow-hidden">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Badge>Featured</Badge>
                        <span className="text-xs text-muted-foreground">
                          {post.published_at &&
                            new Date(post.published_at).toLocaleDateString("nl-NL", {
                              day: "numeric",
                              month: "long",
                            })}
                        </span>
                      </div>
                      <CardTitle className="text-lg leading-tight">{post.title}</CardTitle>
                    </CardHeader>
                    {post.intro && (
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {post.intro}
                        </p>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              ))}
          </div>
        </section>
      )}

      {/* Recent news */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Laatste nieuws</h2>
          <Link
            href="/news"
            className="flex items-center gap-1 text-sm text-accent hover:text-accent-hover"
          >
            Bekijk alles <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {news.length === 0 ? (
          <p className="text-sm text-muted-foreground">Geen nieuwsberichten beschikbaar.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {news
              .filter((n) => !n.featured)
              .slice(0, 6)
              .map((post) => (
                <Link key={post.id} href={`/news/${post.id}`}>
                  <Card className="h-full transition-colors hover:bg-card-hover">
                    <CardHeader className="pb-2">
                      <span className="text-xs text-muted-foreground">
                        {post.published_at &&
                          new Date(post.published_at).toLocaleDateString("nl-NL", {
                            day: "numeric",
                            month: "long",
                          })}
                      </span>
                      <CardTitle className="text-sm leading-snug">{post.title}</CardTitle>
                    </CardHeader>
                    {post.intro && (
                      <CardContent>
                        <p className="text-xs text-muted-foreground line-clamp-2">{post.intro}</p>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              ))}
          </div>
        )}
      </section>

      {/* Recent analyses */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Laatste analyses</h2>
          <Link
            href="/analyses"
            className="flex items-center gap-1 text-sm text-accent hover:text-accent-hover"
          >
            Bekijk alles <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {analyses.length === 0 ? (
          <p className="text-sm text-muted-foreground">Geen analyses beschikbaar.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {analyses.map((post) => (
              <Link key={post.id} href={`/analyses/${post.id}`}>
                <Card className="h-full transition-colors hover:bg-card-hover">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      {post.featured && <Badge variant="secondary">Featured</Badge>}
                      <span className="text-xs text-muted-foreground">
                        {post.published_at &&
                          new Date(post.published_at).toLocaleDateString("nl-NL", {
                            day: "numeric",
                            month: "long",
                          })}
                      </span>
                    </div>
                    <CardTitle className="text-sm leading-snug">{post.title}</CardTitle>
                  </CardHeader>
                  {post.subtitle && (
                    <CardContent>
                      <p className="text-xs text-muted-foreground line-clamp-2">{post.subtitle}</p>
                    </CardContent>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
