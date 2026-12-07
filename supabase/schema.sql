-- ==========================================
-- 1. Tabel Master 10 Kabupaten/Kota Kaltim
-- ==========================================
CREATE TABLE IF NOT EXISTS public.regencies (
  id SERIAL PRIMARY KEY,
  province VARCHAR(100) NOT NULL DEFAULT 'Kalimantan Timur',
  name VARCHAR(100) NOT NULL UNIQUE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('Kabupaten', 'Kota')),
  region_code VARCHAR(10) UNIQUE
);

-- ==========================================
-- 2. Tabel Data Kinerja & Hasil K-Means
-- ==========================================
CREATE TABLE IF NOT EXISTS public.waste_performances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regency_id INTEGER NOT NULL REFERENCES public.regencies(id) ON DELETE CASCADE,
  year SMALLINT NOT NULL CHECK (year BETWEEN 2000 AND 2100),

  timbulan_sampah NUMERIC(16, 2) NOT NULL,
  pengurangan_sampah NUMERIC(18, 10) NOT NULL,
  persen_pengurangan NUMERIC(18, 12) NOT NULL,
  penanganan_sampah NUMERIC(16, 2) NOT NULL,
  persen_penanganan NUMERIC(10, 4) NOT NULL,
  sampah_terkelola NUMERIC(16, 2) NOT NULL,
  persen_terkelola NUMERIC(10, 4) NOT NULL,

  cluster SMALLINT NOT NULL CHECK (cluster IN (0, 1)),
  prioritas VARCHAR(30) NOT NULL CHECK (prioritas IN ('Prioritas Tinggi', 'Prioritas Rendah')),

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT unique_regency_year UNIQUE (regency_id, year)
);

CREATE INDEX IF NOT EXISTS idx_waste_performances_year ON public.waste_performances(year);
CREATE INDEX IF NOT EXISTS idx_waste_performances_cluster ON public.waste_performances(cluster);

-- ==========================================
-- 3. View Gabungan untuk Query Frontend
-- ==========================================
CREATE OR REPLACE VIEW public.v_waste_performances AS
SELECT
  wp.id,
  r.province,
  r.id AS regency_id,
  r.name AS kabupaten_kota,
  r.type AS tipe_wilayah,
  r.region_code,
  wp.year AS tahun,
  wp.timbulan_sampah,
  wp.pengurangan_sampah,
  wp.persen_pengurangan,
  wp.penanganan_sampah,
  wp.persen_penanganan,
  wp.sampah_terkelola,
  wp.persen_terkelola,
  wp.cluster,
  wp.prioritas
FROM public.waste_performances wp
JOIN public.regencies r ON r.id = wp.regency_id;

-- ==========================================
-- 4. Row Level Security (Akses Publik Read-Only, Admin Write)
-- ==========================================
ALTER TABLE public.regencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waste_performances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read regencies" ON public.regencies;
CREATE POLICY "Public read regencies"
  ON public.regencies FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read waste performances" ON public.waste_performances;
CREATE POLICY "Public read waste performances"
  ON public.waste_performances FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated write waste performances" ON public.waste_performances;
CREATE POLICY "Authenticated write waste performances"
  ON public.waste_performances FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ==========================================
-- 5. Seed Master 10 Kabupaten/Kota Kaltim
-- ==========================================
INSERT INTO public.regencies (name, type) VALUES
  ('Kab. Paser', 'Kabupaten'),
  ('Kab. Kutai Kartanegara', 'Kabupaten'),
  ('Kab. Berau', 'Kabupaten'),
  ('Kab. Kutai Barat', 'Kabupaten'),
  ('Kab. Kutai Timur', 'Kabupaten'),
  ('Kab. Penajam Paser Utara', 'Kabupaten'),
  ('Kab. Mahakam Ulu', 'Kabupaten'),
  ('Kota Balikpapan', 'Kota'),
  ('Kota Samarinda', 'Kota'),
  ('Kota Bontang', 'Kota')
ON CONFLICT (name) DO NOTHING;
