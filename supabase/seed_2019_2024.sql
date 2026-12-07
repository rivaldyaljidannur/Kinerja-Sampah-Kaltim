-- Seed 60 baris data kinerja pengelolaan sampah Kaltim (2019–2024)
-- Jalankan setelah supabase/schema.sql

WITH raw_data (
  kabupaten_kota, year, timbulan_sampah, pengurangan_sampah, persen_pengurangan,
  penanganan_sampah, persen_penanganan, sampah_terkelola, persen_terkelola,
  cluster, prioritas
) AS (
  VALUES
    -- 2019
    ('Kab. Paser', 2019, 41831.34, 4954.83, 11.8447795361086, 24217.75, 57.89, 29172.58, 69.74, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2019, 75858.97, 5534.5, 7.29577530514849, 16961.55, 22.36, 22496.05, 29.66, 0, 'Prioritas Tinggi'),
    ('Kab. Berau', 2019, 59040.68, 5112.11, 8.65862317303933, 16425, 27.82, 21537.11, 36.48, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Barat', 2019, 25639.06, 14830.8530769231, 57.8447613794074, 10482.97, 40.89, 10482.97, 40.89, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2019, 77355.18, 10645.85, 13.762297495785, 31207.5, 40.34, 41853.35, 54.11, 0, 'Prioritas Tinggi'),
    ('Kab. Penajam Paser Utara', 2019, 39386.69, 4026.11, 10.2220064696983, 8555.6, 21.72, 12581.71, 31.94, 0, 'Prioritas Tinggi'),
    ('Kab. Mahakam Ulu', 2019, 5584.64, 14830.8530769231, 265.565069134682, 1460, 26.14, 1460, 26.14, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2019, 167397.98, 33910.6, 20.2574726409482, 237.25, 0.14, 34147.85, 20.4, 0, 'Prioritas Tinggi'),
    ('Kota Samarinda', 2019, 222992.22, 33167.22, 14.8737117375665, 163081.23, 73.13, 196248.45, 88.01, 1, 'Prioritas Rendah'),
    ('Kota Bontang', 2019, 37122.72, 6808.07, 18.3393619864062, 29075.9, 78.32, 35883.97, 96.66, 1, 'Prioritas Rendah'),
    -- 2020
    ('Kab. Paser', 2020, 39628.93, 4506.69, 11.3722222628771, 24572.13, 62.01, 29078.82, 73.38, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2020, 77215.9, 5823.72, 7.54212539127304, 17927.78, 23.22, 23751.5, 30.76, 0, 'Prioritas Tinggi'),
    ('Kab. Berau', 2020, 59040.68, 5112.11, 8.65862317303933, 16425, 27.82, 21537.11, 36.48, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Barat', 2020, 25639.06, 14830.8530769231, 57.8447613794074, 10482.97, 40.89, 10482.97, 40.89, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2020, 77355.18, 10645.85, 13.762297495785, 31207.5, 40.34, 41853.35, 54.11, 0, 'Prioritas Tinggi'),
    ('Kab. Penajam Paser Utara', 2020, 39889.94, 10835.71, 27.1640167922037, 12822.45, 32.14, 23658.16, 59.31, 0, 'Prioritas Tinggi'),
    ('Kab. Mahakam Ulu', 2020, 5584.64, 14830.8530769231, 265.565069134682, 1460, 26.14, 1460, 26.14, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2020, 175865.25, 39021.15, 22.1880957153275, 237.25, 0.13, 39258.4, 22.32, 0, 'Prioritas Tinggi'),
    ('Kota Samarinda', 2020, 226578.93, 31186.61, 13.7641262583419, 166657.18, 73.55, 197843.79, 87.32, 1, 'Prioritas Rendah'),
    ('Kota Bontang', 2020, 37769.85, 7446.62, 19.7157785905954, 29139.48, 77.15, 36586.1, 96.87, 1, 'Prioritas Rendah'),
    -- 2021
    ('Kab. Paser', 2021, 42080.85, 4422.22, 10.5088656716773, 25528, 60.66, 29950.23, 71.17, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2021, 81243.53, 11244.23, 13.8401544098342, 56433.96, 69.46, 67678.2, 83.3, 1, 'Prioritas Rendah'),
    ('Kab. Berau', 2021, 59040.68, 5112.11, 8.65862317303933, 16425, 27.82, 21537.11, 36.48, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Barat', 2021, 25639.06, 14830.8530769231, 57.8447613794074, 10482.97, 40.89, 10482.97, 40.89, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2021, 77461.58, 15598.7, 20.1373377615071, 54817.31, 70.77, 70416.01, 90.9, 1, 'Prioritas Rendah'),
    ('Kab. Penajam Paser Utara', 2021, 33766.52, 7539.89, 22.329484945443, 20645.75, 61.14, 28185.64, 83.47, 1, 'Prioritas Rendah'),
    ('Kab. Mahakam Ulu', 2021, 5584.64, 14830.8530769231, 265.565069134682, 1460, 26.14, 1460, 26.14, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2021, 181479.86, 43788.93, 24.1288096651607, 135830.73, 74.85, 179619.65, 98.97, 1, 'Prioritas Rendah'),
    ('Kota Samarinda', 2021, 212376.71, 33608.66, 15.8250214912925, 172103.99, 81.04, 205712.65, 96.86, 1, 'Prioritas Rendah'),
    ('Kota Bontang', 2021, 37894.33, 7691.11, 20.2962026245087, 30069.06, 79.35, 37760.17, 99.65, 1, 'Prioritas Rendah'),
    -- 2022
    ('Kab. Paser', 2022, 43300.97, 4574.67, 10.5648210652094, 26276.86, 60.68, 30851.53, 71.25, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2022, 114524.75, 18837.64, 16.4485318675657, 80372.27, 70.18, 99209.91, 86.63, 1, 'Prioritas Rendah'),
    ('Kab. Berau', 2022, 49801.88, 9189.08, 18.4512713174683, 24936.8, 50.07, 34125.88, 68.52, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Barat', 2022, 25639.06, 14830.8530769231, 57.8447613794074, 10482.97, 40.89, 10482.97, 40.89, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2022, 77674.37, 10041.04, 12.9270955142604, 35748.1, 46.02, 45789.14, 58.95, 0, 'Prioritas Tinggi'),
    ('Kab. Penajam Paser Utara', 2022, 35033.98, 7924.64, 22.6198679110966, 21429.15, 61.17, 29353.79, 83.79, 1, 'Prioritas Rendah'),
    ('Kab. Mahakam Ulu', 2022, 5584.64, 14830.8530769231, 265.565069134682, 1460, 26.14, 1460, 26.14, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2022, 187875.03, 48850.81, 26.0017576577366, 137337.89, 73.1, 186188.7, 99.1, 1, 'Prioritas Rendah'),
    ('Kota Samarinda', 2022, 214347.89, 42048.7, 19.6170347186529, 171784.81, 80.14, 213833.51, 99.76, 1, 'Prioritas Rendah'),
    ('Kota Bontang', 2022, 38046.4, 10185.67, 26.7717050759073, 27731.41, 72.89, 37917.08, 99.66, 1, 'Prioritas Rendah'),
    -- 2023
    ('Kab. Paser', 2023, 44299.9, 4454.48, 10.0552822918336, 27440.35, 61.94, 31894.83, 72, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2023, 117121.18, 17462.77, 14.9100017605697, 78939.61, 67.4, 96402.37, 82.31, 1, 'Prioritas Rendah'),
    ('Kab. Berau', 2023, 51282.14, 9605.89, 18.7314530945861, 31118.31, 60.68, 40724.2, 79.41, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Barat', 2023, 25843.02, 0, 0, 10776.99, 41.7, 10776.99, 41.7, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2023, 77706.13, 407.45, 0.524347306962784, 41720.61, 53.69, 42128.06, 54.21, 0, 'Prioritas Tinggi'),
    ('Kab. Penajam Paser Utara', 2023, 35873.3, 7252.76, 20.217710665035, 13418.13, 37.4, 20670.89, 57.62, 0, 'Prioritas Tinggi'),
    ('Kab. Mahakam Ulu', 2023, 6538.11, 0.15, 0.00229424099625121, 2555, 39.08, 2555.15, 39.08, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2023, 193038.43, 52142.72, 27.0115748454854, 139878.65, 72.46, 192021.37, 99.47, 1, 'Prioritas Rendah'),
    ('Kota Samarinda', 2023, 218799.98, 43203.88, 19.7458336147928, 174555.35, 79.78, 217759.23, 99.52, 1, 'Prioritas Rendah'),
    ('Kota Bontang', 2023, 38829.46, 11690.7, 30.1078098948582, 27016.15, 69.58, 38706.85, 99.68, 1, 'Prioritas Rendah'),
    -- 2024
    ('Kab. Paser', 2024, 44299.9, 4396.04, 9.92336325815634, 27528.26, 62.14, 31924.3, 72.06, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Kartanegara', 2024, 135200.79, 21197.61, 15.6786140080986, 78337.36, 57.94, 99534.97, 73.62, 1, 'Prioritas Rendah'),
    ('Kab. Berau', 2024, 52732.1, 9202.09, 17.4506420188083, 33921.88, 64.33, 43123.96, 81.78, 1, 'Prioritas Rendah'),
    ('Kab. Kutai Barat', 2024, 26297.37, 24.71, 0.0939637690004742, 10831.23, 41.19, 10855.94, 41.28, 0, 'Prioritas Tinggi'),
    ('Kab. Kutai Timur', 2024, 79082.18, 7390.65, 9.3455314458959, 39226.37, 49.6, 46617.02, 58.95, 0, 'Prioritas Tinggi'),
    ('Kab. Penajam Paser Utara', 2024, 36427, 5190.79, 14.2498421500535, 18551.64, 50.93, 23742.43, 65.18, 1, 'Prioritas Rendah'),
    ('Kab. Mahakam Ulu', 2024, 6744.85, 91.25, 1.35288405227692, 2482, 36.8, 2573.25, 38.15, 0, 'Prioritas Tinggi'),
    ('Kota Balikpapan', 2024, 195151.92, 48821.26, 25.0170533807713, 141064.9, 72.28, 189886.16, 97.3, 1, 'Prioritas Rendah'),
    ('Kota Samarinda', 2024, 220209.83, 18145.92, 8.24028609440369, 87820.06, 39.88, 105965.98, 48.12, 0, 'Prioritas Tinggi'),
    ('Kota Bontang', 2024, 38962.93, 11127.39, 28.5589148454698, 27710.07, 71.12, 38837.46, 99.68, 1, 'Prioritas Rendah')
)
INSERT INTO public.waste_performances (
  regency_id,
  year,
  timbulan_sampah,
  pengurangan_sampah,
  persen_pengurangan,
  penanganan_sampah,
  persen_penanganan,
  sampah_terkelola,
  persen_terkelola,
  cluster,
  prioritas
)
SELECT
  r.id,
  rd.year,
  rd.timbulan_sampah,
  rd.pengurangan_sampah,
  rd.persen_pengurangan,
  rd.penanganan_sampah,
  rd.persen_penanganan,
  rd.sampah_terkelola,
  rd.persen_terkelola,
  rd.cluster,
  rd.prioritas
FROM raw_data rd
JOIN public.regencies r ON r.name = rd.kabupaten_kota
ON CONFLICT (regency_id, year) DO UPDATE SET
  timbulan_sampah = EXCLUDED.timbulan_sampah,
  pengurangan_sampah = EXCLUDED.pengurangan_sampah,
  persen_pengurangan = EXCLUDED.persen_pengurangan,
  penanganan_sampah = EXCLUDED.penanganan_sampah,
  persen_penanganan = EXCLUDED.persen_penanganan,
  sampah_terkelola = EXCLUDED.sampah_terkelola,
  persen_terkelola = EXCLUDED.persen_terkelola,
  cluster = EXCLUDED.cluster,
  prioritas = EXCLUDED.prioritas;
