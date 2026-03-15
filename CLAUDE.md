# Lex's Insights — Bouwinstructies voor Claude Code

## Wat we bouwen
Een invite-only investment platform genaamd "Lex's Insights". Lex is de enige admin.
Andere gebruikers zijn viewers met 3 tiers met verschillende zichtbaarheid.

## Tech stack
- Next.js 14 (App Router)
- Supabase (auth + database + row-level security)
- Tailwind CSS + shadcn/ui
- Recharts (portfolio grafieken)
- TipTap (rich text editor voor nieuws/analyses)
- TypeScript

## Database schema (Supabase)

### users (via Supabase Auth + profiles tabel)
- id (uuid, FK naar auth.users)
- naam
- email
- role: 'admin' | 'viewer'
- tier: 1 | 2 | 3 (null voor admin)
- status: 'active' | 'inactive'
- invited_at
- last_login

### invites
- id
- email
- tier (1/2/3)
- token (uniek)
- status: 'pending' | 'accepted' | 'expired'
- expires_at
- created_at

### portfolio_snapshots
- id
- snapshot_datetime
- portfolio_index_value (numeric)
- source_type: 'csv' | 'manual'
- import_status
- created_at

### holding_snapshots
- id
- snapshot_id (FK)
- symbol
- name
- asset_class: 'ETF' | 'Aandeel' | 'Obligatie' | 'Cash' | 'Commodity' | 'Crypto'
- region: 'Noord-Amerika' | 'Europa' | 'Azië' | 'Opkomend' | 'Globaal' | 'Overig'
- instrument_type: 'ETF' | 'Aandeel' | 'Obligatie' | 'Cash' | 'Overig'
- weight (numeric, percentage)
- price (numeric)

### benchmark_series
- id
- date
- benchmark_name: 'ACWI' | 'S&P 500' | 'STOXX Europe'
- benchmark_value (numeric)

### news_posts
- id
- title
- intro
- body (rich text / HTML)
- status: 'draft' | 'published'
- featured (boolean)
- visible_tiers (int[], bijv. [1,2,3])
- image_url (optioneel)
- published_at
- created_by (FK users)
- created_at

### analysis_posts
- id
- title
- subtitle (optioneel)
- body (rich text / HTML)
- featured (boolean)
- visible_tiers (int[])
- published_at
- created_by (FK users)
- created_at

## Rollen & toegang

### Admin (Lex)
Heeft toegang tot alles: dashboard, portfolio, holdings, nieuws beheer, analyse beheer, gebruikers & invites, instellingen, CSV import.

### Tier 1 — Full Access Viewer
Ziet: home, nieuws, analyses, performance, benchmarks, allocatie, holdings + wegingen, portfolio detailpagina's

### Tier 2 — Performance Viewer
Ziet: home, nieuws, analyses, totale performance, benchmarks
Ziet NIET: holdings, wegingen, portfolio samenstelling

### Tier 3 — Content Viewer
Ziet: home, nieuws, analyses
Ziet NIET: performance, benchmarks, holdings, allocatie

## Pagina-structuur

### Admin pagina's (/admin/*)
- /admin → Dashboard met portfolio banner, nieuws, analyses overzicht
- /admin/portfolio → Performance grafiek vs benchmarks, periode filters
- /admin/portfolio/holdings → Holdings per asset class, regio, type
- /admin/news → Nieuwsbeheer (lijst, aanmaken, bewerken)
- /admin/news/new → Nieuw bericht schrijven (TipTap editor)
- /admin/analyses → Analysebeheer
- /admin/analyses/new → Nieuwe analyse schrijven
- /admin/users → Gebruikersoverzicht + tier beheer
- /admin/invites → Uitnodigingen versturen + beheren
- /admin/import → CSV upload voor portfolio snapshots
- /admin/settings → Profielinstellingen

### Viewer pagina's (/)
- / → Home (dynamisch per tier)
- /portfolio → Performance (tier 1 + 2)
- /holdings → Holdings detail (tier 1 only)
- /news → Nieuwsoverzicht
- /news/[slug] → Nieuwsbericht detail
- /analyses → Analyseoverzicht
- /analyses/[slug] → Analyse detail
- /settings → Persoonlijke instellingen

### Auth pagina's
- /login → Login pagina
- /invite/[token] → Invite acceptatie + account aanmaken

## Design richtlijnen
- Desktop-first, wel responsive
- Donker professioneel kleurenschema (dark mode): achtergrond #0f1117, cards #1a1d27, accent kleur diepblauw/indigo
- Strakke financiële dashboardstijl (denk Bloomberg terminal maar mooier)
- Gebruik shadcn/ui componenten
- Charts met Recharts, lijngrafieken voor portfolio performance

## Portfolio logica
- Performance wordt berekend op basis van portfolio_index_value over tijd (snapshots)
- Geïndexeerd op 100 bij startpunt
- Benchmarks ook geïndexeerd op 100 bij zelfde startpunt
- Periodefilters: Since Start, YTD, 1M, 3M, 1Y
- Relatieve outperformance = portfolio return - benchmark return

## CSV import formaat
Headers: date, symbol, name, asset_class, region, instrument_type, weight, price, portfolio_index_value
Voorbeeld rij: 2024-01-15, VWRL, Vanguard FTSE All-World, ETF, Globaal, ETF, 35.5, 98.42, 112.4

## Invite flow
1. Admin stuurt invite naar email (token wordt gegenereerd)
2. Gebruiker krijgt link: /invite/[token]
3. Gebruiker stelt wachtwoord in, account wordt aangemaakt
4. Tier is al ingesteld door admin

## Supabase Row Level Security
- news_posts: visible als published EN tier van user zit in visible_tiers
- analysis_posts: zelfde logica
- portfolio_snapshots: alleen zichtbaar voor admin en tier 1+2
- holding_snapshots: alleen zichtbaar voor admin en tier 1
- profiles: user ziet alleen eigen profiel, admin ziet alles

## Eerste MVP prioriteiten (bouw in deze volgorde)
1. Supabase setup (schema + RLS + seed data)
2. Auth flow (login + invite acceptatie)
3. Admin dashboard basis
4. Portfolio performance pagina met grafiek
5. Holdings pagina
6. Nieuws (lijst + detail + admin beheer)
7. Analyses (lijst + detail + admin beheer)
8. Gebruikers & invites beheer
9. CSV import
10. Tier-based viewer pagina's

## Lokale ontwikkeling
- Gebruik Supabase lokaal via supabase CLI OF verbind direct met Supabase cloud project
- .env.local met NEXT_PUBLIC_SUPABASE_URL en NEXT_PUBLIC_SUPABASE_ANON_KEY
- npm run dev op port 3000
