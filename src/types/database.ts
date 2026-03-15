export type UserRole = "admin" | "viewer"
export type UserStatus = "active" | "inactive"
export type InviteStatus = "pending" | "accepted" | "expired"
export type SourceType = "csv" | "manual"
export type AssetClass = "ETF" | "Aandeel" | "Obligatie" | "Cash" | "Commodity" | "Crypto"
export type Region = "Noord-Amerika" | "Europa" | "Azië" | "Opkomend" | "Globaal" | "Overig"
export type InstrumentType = "ETF" | "Aandeel" | "Obligatie" | "Cash" | "Overig"
export type BenchmarkName = "ACWI" | "S&P 500" | "STOXX Europe"
export type PostStatus = "draft" | "published"
export type Tier = 1 | 2 | 3

export interface Profile {
  id: string
  naam: string
  email: string
  role: UserRole
  tier: Tier | null
  status: UserStatus
  invited_at: string | null
  last_login: string | null
}

export interface Invite {
  id: string
  email: string
  tier: Tier
  token: string
  status: InviteStatus
  expires_at: string
  created_at: string
}

export interface PortfolioSnapshot {
  id: string
  snapshot_datetime: string
  portfolio_index_value: number
  source_type: SourceType
  import_status: string | null
  created_at: string
}

export interface HoldingSnapshot {
  id: string
  snapshot_id: string
  symbol: string
  name: string
  asset_class: AssetClass
  region: Region
  instrument_type: InstrumentType
  weight: number
  price: number
}

export interface BenchmarkSeries {
  id: string
  date: string
  benchmark_name: BenchmarkName
  benchmark_value: number
}

export interface NewsPost {
  id: string
  title: string
  intro: string | null
  body: string
  status: PostStatus
  featured: boolean
  visible_tiers: number[]
  image_url: string | null
  published_at: string | null
  created_by: string
  created_at: string
}

export interface AnalysisPost {
  id: string
  title: string
  subtitle: string | null
  body: string
  featured: boolean
  visible_tiers: number[]
  published_at: string | null
  created_by: string
  created_at: string
}
