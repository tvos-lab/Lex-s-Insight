-- ============================================
-- Fix: Verwijder de kapotte test viewer
-- De directe SQL INSERT in auth.users werkt niet
-- met Supabase Auth (GoTrue). Gebruik in plaats
-- daarvan het Supabase Dashboard.
-- ============================================

-- Stap 1: Verwijder de oude test viewer (cascade delete verwijdert ook het profiel)
DELETE FROM auth.users WHERE email = 'testviewer@lexinsights.nl';

-- Stap 2: Maak de test viewer aan via het Supabase Dashboard:
--   1. Ga naar Authentication > Users > Add User
--   2. Email: testviewer@lexinsights.nl
--   3. Password: TestWachtwoord123!
--   4. Vink "Auto Confirm User" aan
--   5. Klik Create

-- Stap 3: Voer daarna dit uit om het profiel aan te vullen
-- (de trigger maakt een basis profiel, maar we willen tier 1)
-- Wacht tot je de user hebt aangemaakt in het dashboard,
-- voer dan dit uit:
UPDATE public.profiles
SET
  naam = 'Test Viewer',
  role = 'viewer',
  tier = 1,
  status = 'active'
WHERE email = 'testviewer@lexinsights.nl';
