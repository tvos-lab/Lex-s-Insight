-- ============================================
-- Lex's Insights — Seed Data
-- ============================================
-- Voer dit uit in de Supabase SQL Editor NADAT:
-- 1. De migratie (001_initial_schema.sql) is uitgevoerd
-- 2. De test viewer user is aangemaakt
-- ============================================

-- Haal de user ID op van de test viewer (of admin) om als created_by te gebruiken.
-- We maken eerst een admin profiel aan als die er nog niet is,
-- zodat news/analysis posts een geldige created_by FK hebben.

-- ============================================
-- ADMIN USER (als die nog niet bestaat)
-- ============================================
DO $$
DECLARE
  admin_id UUID;
BEGIN
  -- Check of er al een admin profiel is
  SELECT id INTO admin_id FROM public.profiles WHERE role = 'admin' LIMIT 1;

  -- Als er geen admin is, gebruik dan de test viewer als created_by
  IF admin_id IS NULL THEN
    SELECT id INTO admin_id FROM public.profiles LIMIT 1;
  END IF;

  -- Als er helemaal geen profielen zijn, stop
  IF admin_id IS NULL THEN
    RAISE EXCEPTION 'Geen profielen gevonden. Maak eerst een user aan.';
  END IF;

  -- ============================================
  -- NIEUWS (3 berichten, 1 featured)
  -- ============================================
  INSERT INTO public.news_posts (title, intro, body, status, featured, visible_tiers, published_at, created_by) VALUES
  (
    'Portfoliowijzigingen Q4 2024: Meer focus op kwaliteitsaandelen',
    'Na een sterk derde kwartaal verschuiven we de allocatie richting bedrijven met sterke balansen en consistente cashflows.',
    '<h2>Waarom kwaliteit nu voorop staat</h2>
<p>De markt heeft een indrukwekkende rally achter de rug, maar de waarderingen lopen op. In deze fase van de cyclus verschuiven we naar bedrijven die bewezen hebben om door verschillende marktomstandigheden heen te presteren.</p>
<h3>Concrete wijzigingen</h3>
<ul>
<li><strong>VWRL</strong> weging verhoogd van 30% naar 35.5% — brede spreiding blijft de kern</li>
<li><strong>Apple (AAPL)</strong> positie opgebouwd tot 20% — sterk ecosysteem, terugkoopprogramma</li>
<li><strong>Microsoft (MSFT)</strong> positie op 18% — AI-groeiverhaal + enterprise stabiliteit</li>
<li><strong>iShares Core EUR Govt Bond</strong> verlaagd naar 16.5% — renterisico afgebouwd</li>
<li><strong>Cash</strong> op 10% — droog kruit voor kansen in Q1 2025</li>
</ul>
<h3>Vooruitblik</h3>
<p>We verwachten dat kwaliteitsaandelen het goed blijven doen zolang de economische groei matigt maar positief blijft. De obligatiepositie biedt een buffer bij onverwachte tegenwind.</p>',
    'published',
    TRUE,
    '{1,2,3}',
    '2024-12-15 10:00:00+01',
    admin_id
  ),
  (
    'Marktupdate: Fed houdt rente stabiel, markten reageren positief',
    'De Federal Reserve liet de rente ongewijzigd op de decembervergadering. Aandelen stegen breed.',
    '<p>De Fed besloot om de rente stabiel te houden op 5.25-5.50%, in lijn met de marktverwachtingen. Voorzitter Powell gaf aan dat de inflatie "op de goede weg is" maar dat er meer data nodig is voordat er versoepeld wordt.</p>
<h3>Marktreactie</h3>
<p>De S&amp;P 500 steeg 1.2% na het besluit. Technologieaandelen waren de grootste stijgers, met de Nasdaq die 1.8% won. Europese markten volgden met bescheidener winsten van 0.5-0.8%.</p>
<h3>Wat betekent dit voor de portfolio?</h3>
<p>Een stabiele rente-omgeving is positief voor onze aandelenpositie. De obligatiepositie profiteert van de verwachting dat de volgende beweging een renteverlaging zal zijn, al kan dat nog tot 2025 duren.</p>',
    'published',
    FALSE,
    '{1,2,3}',
    '2024-12-10 14:30:00+01',
    admin_id
  ),
  (
    'Terugblik november: Sterke maand voor tech en brede markt',
    'November bracht een brede marktrally met uitschieters in technologie en AI-gerelateerde aandelen.',
    '<p>November was een uitstekende maand voor de wereldwijde aandelenmarkten. De portfolio steeg met 3.2%, gedreven door sterke prestaties van zowel de brede markt-ETF als de individuele technologieposities.</p>
<h3>Highlights</h3>
<ul>
<li>VWRL +2.8% — brede rally in ontwikkelde markten</li>
<li>AAPL +5.1% — sterke iPhone 15 verkoopcijfers</li>
<li>MSFT +4.3% — Azure groei boven verwachting</li>
</ul>
<p>De obligatiepositie droeg bescheiden bij met +0.4%, terwijl de cashpositie stabiel bleef.</p>',
    'published',
    FALSE,
    '{1,2,3}',
    '2024-12-01 09:00:00+01',
    admin_id
  );

  -- ============================================
  -- ANALYSES (2 stuks, 1 featured)
  -- ============================================
  INSERT INTO public.analysis_posts (title, subtitle, body, featured, visible_tiers, published_at, created_by) VALUES
  (
    'Diepte-analyse: Waarom brede spreiding de kern blijft van onze strategie',
    'Een kwantitatieve onderbouwing van het belang van diversificatie in het huidige marktklimaat.',
    '<h2>De mythe van concentratie</h2>
<p>Het is verleidelijk om zwaar in te zetten op de winnaars van dit moment — de "Magnificent Seven" technologieaandelen die de markt domineren. Maar historisch gezien is concentratie een van de grootste risico''s voor een portefeuille.</p>

<h3>Data spreekt</h3>
<p>Over de afgelopen 20 jaar had een gespreide portefeuille (70% aandelen, 20% obligaties, 10% cash) een Sharpe ratio van 0.82, vergeleken met 0.71 voor een puur Amerikaanse aandelenportefeuille en 0.65 voor een geconcentreerde tech-portefeuille.</p>

<h3>Onze aanpak</h3>
<p>VWRL als kernpositie (35.5%) biedt blootstelling aan meer dan 3,400 bedrijven wereldwijd. Dit wordt aangevuld met overtuigingsposities in AAPL en MSFT, maar altijd gebufferd door obligaties en cash.</p>

<h3>Conclusie</h3>
<p>Spreiding is geen compromis — het is een strategie die het risico-gecorrigeerd rendement maximaliseert. In een wereld vol onzekerheden blijft dit onze leidraad.</p>',
    TRUE,
    '{1,2,3}',
    '2024-12-12 11:00:00+01',
    admin_id
  ),
  (
    'Rente-outlook 2025: Wat verwachten we en hoe positioneren we ons?',
    'Een analyse van het rentelandschap en de impact op onze obligatie- en aandelenstrategie.',
    '<h2>Waar staan we?</h2>
<p>De Fed funds rate staat op 5.25-5.50%, het hoogste niveau in 22 jaar. De ECB hield de rente op 4.50%. Beide centrale banken hebben aangegeven dat verdere verhogingen onwaarschijnlijk zijn, maar dat verlagingen pas komen als de inflatie overtuigend richting 2% beweegt.</p>

<h3>Ons basisscenario voor 2025</h3>
<ul>
<li><strong>Fed:</strong> 2-3 renteverlagingen in H2 2025, eindigend op 4.50-4.75%</li>
<li><strong>ECB:</strong> 1-2 verlagingen, eindigend op 3.75-4.00%</li>
<li><strong>Implicatie:</strong> Geleidelijke normalisatie, geen agressieve versoepeling</li>
</ul>

<h3>Impact op de portfolio</h3>
<p><strong>Obligaties:</strong> We houden de duration kort tot gemiddeld. Bij dalende rentes stijgen obligatiekoersen, wat onze iShares-positie ten goede komt. We overwegen de weging te verhogen als de eerste verlaging concreet wordt.</p>
<p><strong>Aandelen:</strong> Een lagere rente is positief voor waarderingen, vooral voor groeiaandelen. Onze tech-posities zijn hier goed voor gepositioneerd.</p>

<h3>Risico''s</h3>
<p>Het grootste risico is een scenario waarin de inflatie opnieuw opleeft, waardoor centrale banken de rente langer hoog moeten houden. In dat geval biedt onze cashpositie van 10% bescherming en flexibiliteit.</p>',
    FALSE,
    '{1,2,3}',
    '2024-11-28 15:00:00+01',
    admin_id
  );

  -- ============================================
  -- PORTFOLIO SNAPSHOTS (jul-dec 2024, maandelijks)
  -- Index start op 100, eind ~112
  -- ============================================
  -- Juli 2024: 100.00 (start)
  INSERT INTO public.portfolio_snapshots (id, snapshot_datetime, portfolio_index_value, source_type) VALUES
    ('a0000001-0000-0000-0000-000000000001', '2024-07-01 00:00:00+02', 100.00, 'manual'),
    ('a0000001-0000-0000-0000-000000000002', '2024-07-15 00:00:00+02', 100.85, 'manual'),
    ('a0000001-0000-0000-0000-000000000003', '2024-08-01 00:00:00+02', 101.40, 'manual'),
    ('a0000001-0000-0000-0000-000000000004', '2024-08-15 00:00:00+02', 99.80, 'manual'),
    ('a0000001-0000-0000-0000-000000000005', '2024-09-01 00:00:00+02', 102.10, 'manual'),
    ('a0000001-0000-0000-0000-000000000006', '2024-09-15 00:00:00+02', 103.45, 'manual'),
    ('a0000001-0000-0000-0000-000000000007', '2024-10-01 00:00:00+02', 104.20, 'manual'),
    ('a0000001-0000-0000-0000-000000000008', '2024-10-15 00:00:00+02', 103.60, 'manual'),
    ('a0000001-0000-0000-0000-000000000009', '2024-11-01 00:00:00+01', 106.30, 'manual'),
    ('a0000001-0000-0000-0000-000000000010', '2024-11-15 00:00:00+01', 108.75, 'manual'),
    ('a0000001-0000-0000-0000-000000000011', '2024-12-01 00:00:00+01', 110.20, 'manual'),
    ('a0000001-0000-0000-0000-000000000012', '2024-12-15 00:00:00+01', 112.40, 'manual');

  -- ============================================
  -- HOLDING SNAPSHOTS (gekoppeld aan laatste snapshot dec 15)
  -- 5 posities, totaal gewicht = 100%
  -- ============================================
  INSERT INTO public.holding_snapshots (snapshot_id, symbol, name, asset_class, region, instrument_type, weight, price) VALUES
    ('a0000001-0000-0000-0000-000000000012', 'VWRL', 'Vanguard FTSE All-World UCITS ETF', 'ETF', 'Globaal', 'ETF', 35.5, 108.42),
    ('a0000001-0000-0000-0000-000000000012', 'AAPL', 'Apple Inc.', 'Aandeel', 'Noord-Amerika', 'Aandeel', 20.0, 195.89),
    ('a0000001-0000-0000-0000-000000000012', 'MSFT', 'Microsoft Corporation', 'Aandeel', 'Noord-Amerika', 'Aandeel', 18.0, 374.51),
    ('a0000001-0000-0000-0000-000000000012', 'IEAG', 'iShares Core EUR Govt Bond UCITS ETF', 'Obligatie', 'Europa', 'ETF', 16.5, 121.35),
    ('a0000001-0000-0000-0000-000000000012', 'CASH', 'Cash & Equivalenten', 'Cash', 'Overig', 'Cash', 10.0, 1.00);

  -- ============================================
  -- BENCHMARK DATA (jul-dec 2024, zelfde datums)
  -- ACWI:         100 → ~109 (brede markt, iets minder dan portfolio)
  -- S&P 500:      100 → ~113 (sterk, iets beter dan portfolio)
  -- STOXX Europe: 100 → ~105 (achterblijvend)
  -- ============================================

  -- ACWI
  INSERT INTO public.benchmark_series (date, benchmark_name, benchmark_value) VALUES
    ('2024-07-01', 'ACWI', 100.00),
    ('2024-07-15', 'ACWI', 100.60),
    ('2024-08-01', 'ACWI', 101.10),
    ('2024-08-15', 'ACWI', 99.50),
    ('2024-09-01', 'ACWI', 101.80),
    ('2024-09-15', 'ACWI', 102.40),
    ('2024-10-01', 'ACWI', 103.10),
    ('2024-10-15', 'ACWI', 102.50),
    ('2024-11-01', 'ACWI', 105.20),
    ('2024-11-15', 'ACWI', 106.80),
    ('2024-12-01', 'ACWI', 107.90),
    ('2024-12-15', 'ACWI', 109.10);

  -- S&P 500
  INSERT INTO public.benchmark_series (date, benchmark_name, benchmark_value) VALUES
    ('2024-07-01', 'S&P 500', 100.00),
    ('2024-07-15', 'S&P 500', 101.20),
    ('2024-08-01', 'S&P 500', 101.90),
    ('2024-08-15', 'S&P 500', 100.10),
    ('2024-09-01', 'S&P 500', 102.80),
    ('2024-09-15', 'S&P 500', 104.10),
    ('2024-10-01', 'S&P 500', 105.30),
    ('2024-10-15', 'S&P 500', 104.20),
    ('2024-11-01', 'S&P 500', 107.80),
    ('2024-11-15', 'S&P 500', 110.10),
    ('2024-12-01', 'S&P 500', 111.60),
    ('2024-12-15', 'S&P 500', 113.20);

  -- STOXX Europe
  INSERT INTO public.benchmark_series (date, benchmark_name, benchmark_value) VALUES
    ('2024-07-01', 'STOXX Europe', 100.00),
    ('2024-07-15', 'STOXX Europe', 100.30),
    ('2024-08-01', 'STOXX Europe', 100.70),
    ('2024-08-15', 'STOXX Europe', 99.20),
    ('2024-09-01', 'STOXX Europe', 100.90),
    ('2024-09-15', 'STOXX Europe', 101.30),
    ('2024-10-01', 'STOXX Europe', 101.80),
    ('2024-10-15', 'STOXX Europe', 101.10),
    ('2024-11-01', 'STOXX Europe', 102.90),
    ('2024-11-15', 'STOXX Europe', 103.60),
    ('2024-12-01', 'STOXX Europe', 104.30),
    ('2024-12-15', 'STOXX Europe', 105.10);

END $$;
